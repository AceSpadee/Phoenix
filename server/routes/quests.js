// server/routes/quests.js
const router = require("express").Router();

const Profile = require("../models/Profile");
const QuestInstance = require("../models/QuestInstance");
const Session = require("../models/Session");

const { ensureTodayBodyQuests, pickTemplateForSubsection } = require("../lib/quests");
const { nowTZ, dateKey, nextLocalMidnightUTC } = require("../lib/time");
const { DAILY_SPINS } = require("../config/body");

// Optional sanity check: GET /api/quests/ping
router.get("/ping", (req, res) => res.json({ ok: true, where: "quests" }));

// GET /api/quests/today?cluster=Body
router.get("/today", async (req, res, next) => {
  try {
    const cluster = (req.query.cluster || "Body");
    if (cluster !== "Body") {
      return res.status(400).json({ error: { code: "UNSUPPORTED", message: "Only Body supported for now" } });
    }

    let profile = await Profile.findOne();
    if (!profile) profile = await Profile.create({});

    const list = await ensureTodayBodyQuests(profile);

    // mark completed in bulk
    const questIds = list.map(q => q._id);
    const sessions = await Session.find({ questId: { $in: questIds } })
      .select("questId")
      .lean();
    const completedSet = new Set(sessions.map(s => String(s.questId)));

    // stable sort (section, then created)
    list.sort((a,b) =>
      (a.sectionKey.localeCompare(b.sectionKey) || new Date(a.createdAt) - new Date(b.createdAt))
    );

    // Attach flags; handle doc vs lean
    const mapped = list.map(q => {
      const obj = (q && typeof q.toObject === "function") ? q.toObject() : q;
      return {
        ...obj,
        accepted: !!obj.accepted,
        pinned:   !!obj.pinned,
        completed: completedSet.has(String(obj._id)),
      };
    });

    res.json(mapped);
  } catch (e) { next(e); }
});

/**
 * POST /api/quests/reroll
 * Body: { questId }
 * Rules:
 * - 1 spin per reroll
 * - same-subsection replacement only
 * - if no alternative exists => 409 NO_ALTERNATE (spin not consumed)
 * - spins auto-reset at LA midnight if needed
 */
router.post("/reroll", async (req, res, next) => {
  try {
    const { questId } = req.body || {};
    if (!questId) {
      return res.status(400).json({ error: { code: "BAD_REQUEST", message: "questId required" } });
    }

    const q = await QuestInstance.findById(questId);
    if (!q) {
      return res.status(404).json({ error: { code: "NOT_FOUND", message: "Quest not found" } });
    }

    const today = dateKey(nowTZ());
    if (q.dateKey !== today) {
      return res.status(409).json({ error: { code: "NOT_TODAY", message: "Only today's quests can be rerolled" } });
    }

    let p = await Profile.findOne();
    if (!p) p = await Profile.create({});

    // Ensure spins exist and auto-reset at local midnight if passed
    const spins = p.spins?.Body || { left: DAILY_SPINS, resetAt: null };
    if (!spins.resetAt || new Date(spins.resetAt).getTime() <= Date.now()) {
      spins.left = DAILY_SPINS;
      spins.resetAt = nextLocalMidnightUTC();
    }

    if (spins.left <= 0) {
      return res.status(409).json({ error: { code: "NO_SPINS", message: "No spins left" } });
    }

    // Find an alternate template in the SAME subsection, not used today
    const alt = await pickTemplateForSubsection(q.subsectionKey, q.sectionKey, q.clusterKey, today);

    // If helper returns same template or none, do not consume a spin
    if (!alt || String(alt._id) === String(q.templateId)) {
      return res.status(409).json({ error: { code: "NO_ALTERNATE", message: "No alternate quest available for this subsection today" } });
    }

    // Consume spin and persist
    spins.left -= 1;
    p.spins = { ...p.spins, Body: spins };
    await p.save();

    // Replace the snapshot with the alternate template’s snapshot
    q.templateId = alt._id;
    q.title = alt.title;
    q.note = alt.note;
    q.reason = alt.reason;
    q.baseXP = alt.baseXP;
    q.difficulty = alt.difficulty;
    q.equipmentMode = alt.equipmentMode;
    q.warmupRecommended = !!alt.warmupRecommended;
    await q.save();

    return res.json({ replaced: q.toObject(), spinsLeft: spins.left });
  } catch (e) {
    next(e);
  }
});

// POST /api/quests/accept { questId, accept }
router.post("/accept", async (req, res, next) => {
  try {
    const { questId, accept = true } = req.body || {};
    if (!questId) return res.status(400).json({ error: { code: "BAD_REQUEST", message: "questId required" } });

    const q = await QuestInstance.findById(questId);
    if (!q) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Quest not found" } });

    const today = dateKey(nowTZ());
    if (q.dateKey !== today) {
      return res.status(409).json({ error: { code: "NOT_TODAY", message: "Only today's quests can be accepted" } });
    }

    q.accepted = !!accept;
    await q.save();
    res.json({ ok: true, quest: q.toObject() });
  } catch (e) { next(e); }
});

// POST /api/quests/pin { questId, pin }
router.post("/pin", async (req, res, next) => {
  try {
    const { questId, pin = true } = req.body || {};
    if (!questId) return res.status(400).json({ error: { code: "BAD_REQUEST", message: "questId required" } });

    const q = await QuestInstance.findById(questId);
    if (!q) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Quest not found" } });

    const today = dateKey(nowTZ());
    if (q.dateKey !== today) {
      return res.status(409).json({ error: { code: "NOT_TODAY", message: "Only today's quests can be pinned" } });
    }

    q.pinned = !!pin;
    await q.save();
    res.json({ ok: true, quest: q.toObject() });
  } catch (e) { next(e); }
});

module.exports = router;
