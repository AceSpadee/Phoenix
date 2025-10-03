const router = require("express").Router();
const Session = require("../models/Session");
const QuestInstance = require("../models/QuestInstance");

// GET /api/history/sessions?cluster=Body&from=YYYY-MM-DD&to=YYYY-MM-DD&q=&page=1&limit=50
router.get("/sessions", async (req, res, next) => {
  try {
    const {
      cluster = "Body",
      from = null,
      to = null,
      q = "",
      page = 1,
      limit = 50,
    } = req.query;

    const pg = Math.max(1, parseInt(page, 10) || 1);
    const lim = Math.max(1, Math.min(200, parseInt(limit, 10) || 50));

    const filter = { clusterKey: cluster };
    if (from || to) {
      const range = {};
      if (from) range.$gte = String(from);
      if (to)   range.$lte = String(to);
      filter.dateKey = range;
    }

    // Basic find
    const cursor = Session.find(filter).sort({ createdAt: -1 }).skip((pg-1)*lim).limit(lim).lean();
    const [items, total] = await Promise.all([
      cursor,
      Session.countDocuments(filter),
    ]);

    // Attach quest titles (optional)
    const ids = items.map(s => s.questId).filter(Boolean);
    const quests = await QuestInstance.find({ _id: { $in: ids } }).select("_id title").lean();
    const titleById = new Map(quests.map(q => [String(q._id), q.title]));

    const mapped = items.map(s => ({
      id: String(s._id),
      clusterKey: s.clusterKey,
      sectionKey: s.sectionKey,
      subsectionKey: s.subsectionKey,
      dateKey: s.dateKey,
      createdAt: s.createdAt,
      xpAwarded: s.xpAwarded,
      tier: s.tier,
      status: "Completed", // v1 only completed
      name: titleById.get(String(s.questId)) || "Session",
    }));

    // optional search q (client-side-ish; small result sets)
    const qlc = String(q).trim().toLowerCase();
    const filtered = qlc
      ? mapped.filter(x =>
          (x.name || "").toLowerCase().includes(qlc) ||
          (x.sectionKey || "").toLowerCase().includes(qlc) ||
          (x.subsectionKey || "").toLowerCase().includes(qlc)
        )
      : mapped;

    res.json({ items: filtered, total });
  } catch (e) { next(e); }
});

module.exports = router;
