const router = require("express").Router();
const Profile = require("../models/Profile");
const QuestInstance = require("../models/QuestInstance");
const { nowTZ, dateKey } = require("../lib/time");
const { DAILY_SPINS } = require("../config/body");

router.post("/reset-day", async (req, res, next) => {
  try {
    if (process.env.NODE_ENV === "production") {
      return res.status(403).json({ error: { code: "FORBIDDEN", message: "Dev-only route" } });
    }
    const today = dateKey(nowTZ());
    await QuestInstance.deleteMany({ dateKey: today, clusterKey: "Body" });

    let p = await Profile.findOne();
    if (!p) p = await Profile.create({});
    const nextSpins = { left: DAILY_SPINS, resetAt: null };
    p.spins = { ...(p.spins||{}), Body: nextSpins };
    await p.save();

    res.json({ ok: true, today, spins: nextSpins });
  } catch (e) { next(e); }
});

module.exports = router;
