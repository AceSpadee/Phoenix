require("dotenv").config();
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const Profile = require("./models/Profile");
const Cluster = require("./models/Cluster");
const QuestTemplate = require("./models/QuestTemplate");
const Section = require("./models/Section");
const Subsection = require("./models/Subsection");
const { nextLocalMidnightUTC } = require("./lib/time");
const { DAILY_SPINS } = require("./config/body");

async function seedProfile() {
  let p = await Profile.findOne();
  if (!p) {
    p = await Profile.create({
      name: "Rune",
      level: 3,
      rank: "Initiate",
      theme: "theme-aurora",
      spins: { Body: { left: DAILY_SPINS, resetAt: nextLocalMidnightUTC() } },
      preferences: { body: { equipmentMode: "calisthenics" } }
    });
    console.log("Seeded profile:", p.toJSON());
  } else {
    if (!p.spins?.Body) p.spins = { ...p.spins, Body: { left: DAILY_SPINS, resetAt: nextLocalMidnightUTC() } };
    if (!p.preferences?.body) p.preferences = { ...p.preferences, body: { equipmentMode: "calisthenics" } };
    await p.save();
    console.log("Profile ensured.");
  }
}

async function seedBodyCluster() {
  await Cluster.findOneAndUpdate(
    { key: "Body" },
    { $setOnInsert: { key: "Body", name: "Body", level: 1, xpPct: 0, color: "#00E5A8", built: true, desc: "Physical mastery" } },
    { upsert: true }
  );
  console.log("Body cluster ensured.");
}

async function seedSections() {
  const jsonPath = path.join(__dirname, "seed", "body_sections.json");
  const raw = fs.readFileSync(jsonPath, "utf-8");
  const data = JSON.parse(raw);

  for (const [sectionKey, obj] of Object.entries(data)) {
    const { name, order, baseXP, seedXpPct = 0, subsections = [] } = obj;

    await Section.findOneAndUpdate(
      { clusterKey: "Body", key: sectionKey },
      { $setOnInsert: { clusterKey: "Body", key: sectionKey, name, order, level: 1, xpPct: seedXpPct } },
      { upsert: true }
    );

    for (const sub of subsections) {
      await Subsection.findOneAndUpdate(
        { clusterKey: "Body", sectionKey, key: sub.key },
        { $setOnInsert: { clusterKey: "Body", sectionKey, key: sub.key, name: sub.name, order: sub.order || 0 } },
        { upsert: true }
      );
    }
  }

  console.log("Sections & subsections seeded.");
}

async function seedBeginnerCalisthenicsTemplates() {
  const sections = await Section.find({ clusterKey: "Body" }).lean();
  for (const s of sections) {
    const subs = await Subsection.find({ clusterKey: "Body", sectionKey: s.key }).lean();
    for (const sub of subs) {
      const title = `Beginner ${sub.name}`;
      const note = `Foundations session in ${sub.name.toLowerCase()}.`;
      const reason = `Build ${s.name} via ${sub.name}.`;
      const warmup = /strength|core/i.test(s.key);

      await QuestTemplate.findOneAndUpdate(
        { clusterKey: "Body", sectionKey: s.key, subsectionKey: sub.key, equipmentMode: "calisthenics", difficulty: "beginner" },
        {
          $setOnInsert: {
            clusterKey: "Body",
            sectionKey: s.key,
            subsectionKey: sub.key,
            equipmentMode: "calisthenics",
            difficulty: "beginner",
            title, note, reason,
            baseXP: s.xpPct ? Math.max(6, Math.min(16, Math.round( s.xpPct / 2 ))) : 8, // quick starter; you can tune
            warmupRecommended: warmup
          }
        },
        { upsert: true }
      );
    }
  }
  console.log("Beginner calisthenics templates seeded (one per subsection).");
}

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    await seedProfile();
    await seedBodyCluster();
    await seedSections();
    await seedBeginnerCalisthenicsTemplates();
  } catch (e) {
    console.error(e);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
})();