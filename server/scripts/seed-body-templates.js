// server/scripts/seed-body-templates.js
require("dotenv").config();
const mongoose = require("mongoose");

// Models
const Section = require("../models/Section");
const Subsection = require("../models/Subsection");
const QuestTemplate = require("../models/QuestTemplate");

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("Missing MONGODB_URI in .env");
  process.exit(1);
}

function slugify(s) {
  return String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

// ---------- Editable plan -----------
// Use YOUR section/subsection keys. This script will try to fuzzy-match
// if the exact keys differ and will print what it matched/skipped.
//
// Guidelines:
// - beginner only
// - calisthenics only
// - 2+ templates per active subsection (so reroll can swap)
const PLANS = [
  {
    sectionKey: "strength",
    subsectionKey: "push",
    templates: [
      {
        title: "Push-up Ladder 1–2–3–2–1 (2 rounds)",
        note: "Knees allowed. Rest ≤ 60s between mini-sets.",
        reason: "Build the Push pattern and pressing stamina.",
        baseXP: 12,
        warmupRecommended: true,
      },
      {
        title: "Incline Push-ups 3×8",
        note: "Hands on counter/bench; strict form.",
        reason: "Accessible progression for consistent reps.",
        baseXP: 10,
        warmupRecommended: true,
      },
    ],
  },
  {
    sectionKey: "strength",
    subsectionKey: "pull",
    templates: [
      {
        title: "Table Rows 3×8",
        note: "Use a sturdy table; keep body tight.",
        reason: "Foundation for horizontal pulling.",
        baseXP: 12,
      },
      {
        title: "Backpack Rows 3×12",
        note: "Load backpack moderately; hinge and row.",
        reason: "Grove scap retraction with light load.",
        baseXP: 10,
      },
    ],
  },
  {
    sectionKey: "legs",
    subsectionKey: "squat",
    templates: [
      {
        title: "Bodyweight Squats 3×15",
        note: "Full range; steady tempo.",
        reason: "Baseline leg endurance and patterning.",
        baseXP: 12,
        warmupRecommended: true,
      },
      {
        title: "Tempo Squats 3×10 (3-1-1)",
        note: "3s down, 1s pause, 1s up.",
        reason: "Control & stability at depth.",
        baseXP: 12,
      },
    ],
  },
  {
    sectionKey: "legs",
    subsectionKey: "hinge",
    templates: [
      {
        title: "Glute Bridge 3×12",
        note: "Posterior chain activation; slow squeeze at top.",
        reason: "Introduce hip extension safely.",
        baseXP: 10,
      },
      {
        title: "Hip Hinge Drill + Good Mornings 3×12",
        note: "Broomstick on back optional; neutral spine.",
        reason: "Learn hinge mechanics before loading.",
        baseXP: 10,
        warmupRecommended: true,
      },
    ],
  },
  {
    sectionKey: "core",
    subsectionKey: "anti-extension",
    templates: [
      {
        title: "Front Plank 3×20s",
        note: "Ribs down; glutes tight; breathe steady.",
        reason: "Bracing fundamentals.",
        baseXP: 8,
      },
      {
        title: "Dead Bug 3×8/side",
        note: "Slow, keep back flat.",
        reason: "Pattern diaphragmatic breathing + bracing.",
        baseXP: 10,
      },
    ],
  },
  {
    sectionKey: "core",
    subsectionKey: "rotation",
    templates: [
      {
        title: "Quadruped Reach-Through 3×8/side",
        note: "Slow rotation; keep hips quiet.",
        reason: "Gentle thoracic rotation control.",
        baseXP: 8,
      },
      {
        title: "Side Plank 3×15s/side",
        note: "Stacked hips/shoulders; steady breathing.",
        reason: "Lateral chain stability.",
        baseXP: 9,
      },
    ],
  },
  {
    sectionKey: "mobility",
    subsectionKey: "hips",
    templates: [
      {
        title: "90/90 Switches 2×10",
        note: "Smooth transitions; upright torso.",
        reason: "Hip IR/ER mobility foundation.",
        baseXP: 6,
      },
      {
        title: "Half-Kneeling Hip Flexor Stretch 2×30s/side",
        note: "Glute engaged; gentle pelvic tuck.",
        reason: "Ease anterior hip tightness.",
        baseXP: 6,
      },
    ],
  },
  {
    sectionKey: "mobility",
    subsectionKey: "tspine",
    templates: [
      {
        title: "Open Books 2×10/side",
        note: "Slow arcs; exhale into range.",
        reason: "Restore thoracic rotation.",
        baseXP: 6,
      },
      {
        title: "Cat-Camel 2×10",
        note: "Slow segmental flex/extend.",
        reason: "Gentle spinal motion warm-up.",
        baseXP: 6,
      },
    ],
  },
  {
    sectionKey: "conditioning",
    subsectionKey: "easy",
    templates: [
      {
        title: "Brisk Walk 10 min",
        note: "Nasal breathing if possible.",
        reason: "Low-impact aerobic base.",
        baseXP: 8,
      },
      {
        title: "Jump Rope Lite 5×30s ON / 30s OFF",
        note: "Keep cadence light; stop if joints protest.",
        reason: "Coordination + gentle conditioning.",
        baseXP: 10,
        warmupRecommended: true,
      },
    ],
  },
  {
    sectionKey: "balance",
    subsectionKey: "single-leg",
    templates: [
      {
        title: "Single-Leg Balance 3×20s/side",
        note: "Barefoot if safe; focus on tripod foot.",
        reason: "Foundational balance + foot strength.",
        baseXP: 6,
      },
      {
        title: "Tightrope Heel-to-Toe 3×20 steps",
        note: "Slow controlled steps; eyes forward.",
        reason: "Dynamic balance & proprioception.",
        baseXP: 7,
      },
    ],
  },
];

// --------- seeding helpers ----------
async function main() {
  await mongoose.connect(uri);
  console.log("Mongo connected");

  const subs = await Subsection.find({ clusterKey: "Body" }).lean();
  const secs = await Section.find({ clusterKey: "Body" }).lean();

  const secKeys = new Set(secs.map((s) => s.key));
  const subByPair = new Map();
  for (const s of subs) {
    subByPair.set(`${s.sectionKey}::${s.key}`.toLowerCase(), s);
  }

  console.log("\nAvailable sections:", [...secKeys].join(", ") || "(none)");
  console.log(
    "Available subsections (section::subsection):",
    subs.length
      ? subs.map((s) => `${s.sectionKey}::${s.key}`).join(", ")
      : "(none)"
  );

  let inserted = 0,
    skipped = 0,
    updated = 0,
    planned = 0;

  for (const plan of PLANS) {
    for (const t of plan.templates) {
      planned++;

      // Try exact pair, then fuzzy best-effort
      let match =
        subByPair.get(`${plan.sectionKey}::${plan.subsectionKey}`.toLowerCase()) ||
        // fuzzy: allow minor naming drift
        [...subByPair.entries()]
          .filter(([k]) => k.startsWith(`${plan.sectionKey.toLowerCase()}::`))
          .map(([_, v]) => v)
          .find(
            (v) =>
              v.key.toLowerCase() === plan.subsectionKey.toLowerCase() ||
              v.key.toLowerCase().includes(plan.subsectionKey.toLowerCase()) ||
              plan.subsectionKey.toLowerCase().includes(v.key.toLowerCase())
          );

      if (!match) {
        console.warn(
          `⚠️  Skip: no matching subsection for plan ${plan.sectionKey} :: ${plan.subsectionKey}`
        );
        skipped++;
        continue;
      }

      const payload = {
        clusterKey: "Body",
        sectionKey: match.sectionKey,
        subsectionKey: match.key,
        slug: slugify(t.title),
        title: t.title,
        note: t.note || "",
        reason: t.reason || `Build ${match.sectionKey}`,
        baseXP: t.baseXP,
        difficulty: "beginner",
        equipmentMode: "calisthenics",
        warmupRecommended: !!t.warmupRecommended,
        tags: t.tags || [],
        active: true,
      };

      const res = await QuestTemplate.updateOne(
        {
          clusterKey: payload.clusterKey,
          sectionKey: payload.sectionKey,
          subsectionKey: payload.subsectionKey,
          slug: payload.slug,
        },
        { $setOnInsert: payload, $set: { active: true } },
        { upsert: true }
      );

      if (res.upsertedCount === 1) {
        inserted++;
        console.log(
          `✓ Inserted: [${payload.sectionKey} / ${payload.subsectionKey}] ${payload.title}`
        );
      } else if (res.matchedCount === 1 && res.modifiedCount === 1) {
        updated++;
        console.log(
          `~ Updated:   [${payload.sectionKey} / ${payload.subsectionKey}] ${payload.title}`
        );
      } else {
        // already present & active
        skipped++;
        // console.log(`= Skipped:   ${payload.title}`);
      }
    }
  }

  console.log(
    `\nDone. Planned: ${planned}, Inserted: ${inserted}, Updated: ${updated}, Skipped: ${skipped}`
  );

  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
