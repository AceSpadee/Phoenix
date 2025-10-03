// server/routes/body.js
const router = require("express").Router();

const Profile = require("../models/Profile");
const Cluster = require("../models/Cluster");
const Section = require("../models/Section");
const Subsection = require("../models/Subsection");
const QuestInstance = require("../models/QuestInstance");
const Session = require("../models/Session");

const { nowTZ, dateKey } = require("../lib/time");
const {
  DAILY_SPINS,
  TIER_MULTIPLIER,
  EFFORT_MULTIPLIER_DEFAULT,
  REPEAT_SUBSECTION_MULTIPLIER,
} = require("../config/body");

/**
 * GET /api/body
 * Returns Body cluster summary + all Body sections.
 */
router.get("/", async (req, res, next) => {
  try {
    const cluster =
      (await Cluster.findOne({ key: "Body" }).lean()) ||
      { key: "Body", level: 1, xpPct: 0 };

    const sections = await Section.find({ clusterKey: "Body" })
      .sort({ order: 1, key: 1 })
      .lean();

    res.json({ cluster, sections });
  } catch (e) {
    next(e);
  }
});

/**
 * GET /api/body/daily
 * Ensures & returns today's Body spins remaining.
 */
router.get("/daily", async (req, res, next) => {
  try {
    const today = dateKey(nowTZ());
    let p = await Profile.findOne();
    if (!p) p = await Profile.create({});

    let spins = p.spins?.Body;
    if (!spins || spins.resetAt !== today) {
      spins = { left: DAILY_SPINS, resetAt: today };
      p.spins = { ...(p.spins || {}), Body: spins };
      await p.save();
    }

    res.json({ spinsLeft: spins.left, resetAt: spins.resetAt });
  } catch (e) {
    next(e);
  }
});

/**
 * GET /api/body/recent?limit=10
 * Recent Body sessions (most recent first).
 */
router.get("/recent", async (req, res, next) => {
  try {
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || "10", 10)));
    const cursor = req.query.cursor || null;

    const query = { clusterKey: "Body" };
    // paginate by ObjectId (newer first)
    if (cursor) query._id = { $lt: new mongoose.Types.ObjectId(cursor) };

    const items = await Session.find(query)
      .sort({ _id: -1 })
      .limit(limit)
      .lean();

    const nextCursor = items.length === limit ? String(items[items.length - 1]._id) : null;

    res.json({ items, nextCursor });
  } catch (e) { next(e); }
});


/* ---------------------------
   XP helper for leveling
---------------------------- */
function applyXP(obj, delta) {
  let xp = Math.max(0, Math.round(delta));
  let level = obj.level || 1;
  let pct = obj.xpPct || 0;
  pct += xp;
  while (pct >= 100) {
    level += 1;
    pct -= 100;
  }
  return { level, xpPct: pct };
}

/**
 * POST /api/body/complete
 * { questId, tier (basic|standard|elite), notes? }
 * Awards XP to Body and its Section, saves Session, returns fresh state.
 */
router.post("/complete", async (req, res, next) => {
  try {
    const { questId, tier = "standard", notes = "" } = req.body || {};
    if (!questId) {
      return res
        .status(400)
        .json({ error: { code: "BAD_REQUEST", message: "questId required" } });
    }
    if (!["basic", "standard", "elite"].includes(tier)) {
      return res.status(400).json({
        error: { code: "BAD_REQUEST", message: "tier must be basic|standard|elite" },
      });
    }

    const q = await QuestInstance.findById(questId).lean();
    if (!q) {
      return res
        .status(404)
        .json({ error: { code: "NOT_FOUND", message: "Quest not found" } });
    }

    const todayKey = dateKey(nowTZ());
    if (q.dateKey !== todayKey) {
      return res.status(409).json({
        error: { code: "NOT_TODAY", message: "Only today's quests can be completed" },
      });
    }

    // Idempotency: return existing session if already completed
    const existing = await Session.findOne({ questId: q._id }).lean();
    if (existing) {
      const cluster = await Cluster.findOne({ key: "Body" }).lean();
      const sections = await Section.find({ clusterKey: "Body" })
        .sort({ order: 1, key: 1 })
        .lean();
      return res.json({ cluster, sections, session: existing, unlocked: [] });
    }

    // Compute XP
    const tierMult = TIER_MULTIPLIER[tier] ?? 1.0;
    let xp = Math.round(q.baseXP * tierMult * EFFORT_MULTIPLIER_DEFAULT);

    // Repeating same subsection again today → 25% XP
    const priorSameSubToday = await Session.findOne({
      clusterKey: "Body",
      subsectionKey: q.subsectionKey,
      dateKey: todayKey,
    }).lean();

    let reduced = false;
    if (priorSameSubToday) {
      xp = Math.round(xp * REPEAT_SUBSECTION_MULTIPLIER);
      reduced = true;
    }

    // Update Body & Section
    const body = await Cluster.findOne({ key: "Body" });
    const sec = await Section.findOne({ clusterKey: "Body", key: q.sectionKey });
    const bodyAfter = applyXP(body, xp);
    const secAfter = applyXP(sec, xp);
    body.level = bodyAfter.level;
    body.xpPct = bodyAfter.xpPct;
    sec.level = secAfter.level;
    sec.xpPct = secAfter.xpPct;
    await Promise.all([body.save(), sec.save()]);

    // Save session
    const session = await Session.create({
      clusterKey: "Body",
      sectionKey: q.sectionKey,
      subsectionKey: q.subsectionKey,
      questId: q._id,
      dateKey: todayKey,
      tier,
      effortAuto: 1.0,
      xpAwarded: xp,
      notes: String(notes || "").slice(0, 500),
    });

    // Simple achievement: first Body session
    const totalBodySessions = await Session.countDocuments({ clusterKey: "Body" });
    const unlocked =
      totalBodySessions === 1 ? [{ name: "🏅 First Body Session unlocked!" }] : [];

    // Return fresh state
    const cluster = body.toObject();
    const sections = await Section.find({ clusterKey: "Body" })
      .sort({ order: 1, key: 1 })
      .lean();

    res.json({ cluster, sections, session: session.toObject(), unlocked, reduced });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
