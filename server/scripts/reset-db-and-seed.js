// server/scripts/reset-db-and-seed.js
require("dotenv").config();
const mongoose = require("mongoose");

// Models
const Profile       = require("../models/Profile");
const Cluster       = require("../models/Cluster");
const Section       = require("../models/Section");
const Subsection    = require("../models/Subsection");
const QuestTemplate = require("../models/QuestTemplate");

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("Missing MONGODB_URI");
  process.exit(1);
}

(async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    const dbName = mongoose.connection?.db?.databaseName;
    console.log(`Connected to MongoDB db="${dbName}"`);

    // 🔥 DROP THE WHOLE DB (dev-only!)
    await mongoose.connection.dropDatabase();
    console.log("Dropped database.");

    // ---- Minimal bootstrap ----

    // 1) Profile (single-user)
    await Profile.create({ name: "Adventurer", rank: "Initiate" });
    console.log("Seeded: Profile");

    // 2) Body cluster
    await Cluster.create({
      key: "Body",
      name: "Body",
      color: "#00E5A8",
      level: 1,
      xpPct: 0,
    });
    console.log("Seeded: Cluster Body");

    // 3) Sections (at least 4 sections fully usable today)
    const sections = [
      { key: "strength",               name: "Strength",                   order: 10 },
      { key: "endurance",              name: "Endurance",                  order: 20 },
      { key: "flexibility_mobility",   name: "Flexibility & Mobility",     order: 30 },
      { key: "balance_stability",      name: "Balance & Stability",        order: 40 },
      // You can list the others here later (performance, specialized, health_vitality, agility, capstone)
    ].map(s => ({ ...s, clusterKey: "Body", level: 1, xpPct: 0 }));

    await Section.insertMany(sections);
    console.log(`Seeded: ${sections.length} Sections`);

    // 4) Subsections (ensure each chosen section has at least ONE subsection)
    const subsections = [
      // strength
      { sectionKey: "strength", subsectionKey: "pushups",            name: "Push-ups",          order: 1 },
      { sectionKey: "strength", subsectionKey: "static",             name: "Static Core",       order: 2 },

      // endurance
      { sectionKey: "endurance", subsectionKey: "walk",              name: "Walking",           order: 1 },

      // flexibility & mobility
      { sectionKey: "flexibility_mobility", subsectionKey: "hip_openers", name: "Hip Openers",  order: 1 },

      // balance & stability
      { sectionKey: "balance_stability", subsectionKey: "single_leg_balance", name: "Single-leg Balance", order: 1 },
    ].map(s => ({ ...s, clusterKey: "Body", key: s.subsectionKey }));

    await Subsection.insertMany(subsections);
    console.log(`Seeded: ${subsections.length} Subsections`);

    // 5) QuestTemplates (≥2 per subsection so reroll has alternates)
    const T = (t) => ({
      clusterKey: "Body",
      difficulty: "beginner",
      equipmentMode: "calisthenics",
      warmupRecommended: !!t.warmupRecommended,
      baseXP: t.baseXP ?? 10,
      sectionKey: t.sectionKey,
      subsectionKey: t.subsectionKey,
      title: t.title,
      note: t.note || "",
      reason: t.reason || "",
    });

    const templates = [
      // strength / pushups
      T({
        sectionKey: "strength", subsectionKey: "pushups",
        title: "Push-up Ladder (Beginner)",
        note: "2×(max−1) in clean form, rest 90s",
        reason: "Build pushing strength",
        baseXP: 13, warmupRecommended: true
      }),
      T({
        sectionKey: "strength", subsectionKey: "pushups",
        title: "Push-ups EMOM ×5",
        note: "Every min on the minute: 5–8 reps",
        reason: "Grease the groove",
        baseXP: 12, warmupRecommended: true
      }),

      // strength / static (core)
      T({
        sectionKey: "strength", subsectionKey: "static",
        title: "Plank Hold (Beginner)",
        note: "3×30s hold, rest 60s",
        reason: "Core stability",
        baseXP: 11, warmupRecommended: true
      }),
      T({
        sectionKey: "strength", subsectionKey: "static",
        title: "Side Plank Alternating",
        note: "3×20s/side, rest 45s",
        reason: "Lateral core strength",
        baseXP: 11, warmupRecommended: true
      }),

      // endurance / walk
      T({
        sectionKey: "endurance", subsectionKey: "walk",
        title: "Brisk Walk 10 min",
        note: "Comfortable pace, nasal breathing",
        reason: "Build aerobic base",
        baseXP: 9
      }),
      T({
        sectionKey: "endurance", subsectionKey: "walk",
        title: "Walk Intervals 12 min",
        note: "1 min brisk / 1 min easy ×6",
        reason: "Intro to intervals",
        baseXP: 10
      }),

      // flexibility_mobility / hip_openers
      T({
        sectionKey: "flexibility_mobility", subsectionKey: "hip_openers",
        title: "Hip Mobility Flow",
        note: "5 min gentle sequence",
        reason: "Unlock range of motion",
        baseXP: 9
      }),
      T({
        sectionKey: "flexibility_mobility", subsectionKey: "hip_openers",
        title: "90/90 Transitions",
        note: "3×8 slow reps, breathe easy",
        reason: "Rotational hip mobility",
        baseXP: 10
      }),

      // balance_stability / single_leg_balance
      T({
        sectionKey: "balance_stability", subsectionKey: "single_leg_balance",
        title: "Single-leg Balance",
        note: "3×30s/side near support",
        reason: "Improve stability",
        baseXP: 10
      }),
      T({
        sectionKey: "balance_stability", subsectionKey: "single_leg_balance",
        title: "Tandem Stance Balance",
        note: "3×45s eyes forward",
        reason: "Ankle & foot control",
        baseXP: 9
      }),
    ];

    await QuestTemplate.insertMany(templates);
    console.log(`Seeded: ${templates.length} QuestTemplates`);

    console.log("✅ Reset & seed complete.");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
