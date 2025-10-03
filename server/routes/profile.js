const router = require("express").Router();
const Profile = require("../models/Profile");

// GET /api/profile -> return the singleton profile (create if missing)
router.get("/", async (req, res, next) => {
  try {
    let p = await Profile.findOne();
    if (!p) p = await Profile.create({});
    res.json(p);
  } catch (e) { next(e); }
});

// PUT /api/profile -> update the singleton profile
router.put("/", async (req, res, next) => {
  try {
    const patch = {};
    if ("name" in req.body) patch.name = String(req.body.name).trim() || "Adventurer";
    if ("level" in req.body) patch.level = Math.max(1, Number(req.body.level) || 1);
    if ("rank" in req.body) patch.rank = String(req.body.rank).trim() || "Initiate";
    if ("theme" in req.body) patch.theme = req.body.theme;

    let p = await Profile.findOne();
    if (!p) p = await Profile.create(patch);
    else {
      Object.assign(p, patch);
      await p.save();
    }
    res.json(p);
  } catch (e) { next(e); }
});

module.exports = router;
