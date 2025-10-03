const Section = require("../models/Section");
const Subsection = require("../models/Subsection");
const QuestTemplate = require("../models/QuestTemplate");
const QuestInstance = require("../models/QuestInstance");
const Session = require("../models/Session");
const Profile = require("../models/Profile");
const { dateKey, nowTZ } = require("./../lib/time");
const { QUESTS_PER_DAY, BEGINNER_ONLY, CALISTHENICS_ONLY } = require("../config/body");

// sort sections by weakness: level asc → xpPct asc → order asc
function sortByWeakness(sections) {
  return [...sections].sort((a,b) => (
    a.level - b.level || a.xpPct - b.xpPct || a.order - b.order
  ));
}

// pick wildcard sectionKey (preferred or next-weakest that isn’t in picked set)
function pickWildcardSectionKey(sectionsSorted, preferredSectionKey, pickedSet) {
  if (preferredSectionKey && !pickedSet.has(preferredSectionKey)) return preferredSectionKey;
  for (const s of sectionsSorted) {
    if (!pickedSet.has(s.key)) return s.key;
  }
  return sectionsSorted[0]?.key; // fallback
}

// choose most-neglected subsection for a section (oldest last completion)
async function pickSubsectionMostNeglected(clusterKey, sectionKey, dateKeyToday) {
  const subs = await Subsection.find({ clusterKey, sectionKey }).sort({ order: 1, key: 1 }).lean();
  if (!subs.length) return null;

  const withLast = await Promise.all(subs.map(async (sub) => {
    const last = await Session.findOne({ clusterKey, sectionKey, subsectionKey: sub.key })
      .sort({ completedAt: -1 }).select({ completedAt:1 }).lean();
    return { ...sub, lastCompletedAt: last?.completedAt || null };
  }));

  withLast.sort((a,b) => {
    const at = a.lastCompletedAt ? new Date(a.lastCompletedAt).getTime() : 0;
    const bt = b.lastCompletedAt ? new Date(b.lastCompletedAt).getTime() : 0;
    // older first (or never completed)
    return at - bt || a.order - b.order;
  });

  // also avoid duplicate subsection already used today
  const todays = await QuestInstance.find({ dateKey: dateKeyToday, clusterKey, sectionKey })
    .select({ subsectionKey:1 }).lean();
  const usedSubs = new Set(todays.map(q => q.subsectionKey));

  for (const cand of withLast) {
    if (!usedSubs.has(cand.key)) return cand;
  }
  // if all are used (rare), just return the least recent anyway (will violate “no dup”, but upstream code prevents choosing the same section twice)
  return withLast[0];
}

// find a template for subsection with constraints; exclude used templates today
async function pickTemplateForSubsection(subsectionKey, sectionKey, clusterKey, dateKeyToday) {
  const filter = { clusterKey, sectionKey, subsectionKey };
  if (BEGINNER_ONLY) filter.difficulty = "beginner";
  if (CALISTHENICS_ONLY) filter.equipmentMode = "calisthenics";

  const all = await QuestTemplate.find(filter).sort({ updatedAt: 1, _id: 1 }).lean();
  if (!all.length) return null;

  const todays = await QuestInstance.find({ dateKey: dateKeyToday, clusterKey, subsectionKey })
    .select({ templateId:1 }).lean();
  const used = new Set(todays.map(q => String(q.templateId)));

  const choice = all.find(t => !used.has(String(t._id))) || all[0]; // LRU-ish
  return choice;
}

// generate (or complete) today’s 4 Body quests — **idempotent**
async function ensureTodayBodyQuests(profile) {
  const clusterKey = "Body";
  const today = dateKey(nowTZ());

  // If we already have enough, return them
  const existing = await QuestInstance.find({ clusterKey, dateKey: today }).lean();
  if (existing.length >= QUESTS_PER_DAY) return existing;

  // Sections sorted weakest → strongest
  const sections = await Section.find({ clusterKey }).sort({ order:1, key:1 }).lean();
  if (!sections.length) return [];

  const sorted = sortByWeakness(sections);
  const pickedKeys = new Set(sorted.slice(0,3).map(s => s.key));
  const preferred = profile?.preferences?.body?.preferredSectionKey || null;
  const wildcard = pickWildcardSectionKey(sorted, preferred, pickedKeys);
  pickedKeys.add(wildcard);

  // Build upsert ops per section (avoid dup section, and safe under concurrency)
  const ops = [];
  for (const sectionKey of pickedKeys) {
    // Skip if we already have a quest for this section today
    if (existing.some(q => q.sectionKey === sectionKey)) continue;

    const sub = await pickSubsectionMostNeglected(clusterKey, sectionKey, today);
    if (!sub) continue;

    const tmpl = await pickTemplateForSubsection(sub.key, sectionKey, clusterKey, today);
    if (!tmpl) continue;

    const snapshot = {
      dateKey: today,
      clusterKey,
      sectionKey,
      subsectionKey: sub.key,

      templateId: tmpl._id,
      title: tmpl.title,
      note: tmpl.note,
      reason: tmpl.reason || `Build ${sectionKey}`,
      baseXP: tmpl.baseXP,
      difficulty: tmpl.difficulty,
      equipmentMode: tmpl.equipmentMode,
      warmupRecommended: !!tmpl.warmupRecommended,
    };

    // Upsert by the unique tuple including sectionKey (matches the fixed index)
    ops.push({
      updateOne: {
        filter: { dateKey: today, clusterKey, sectionKey, subsectionKey: sub.key },
        update: { $setOnInsert: snapshot },
        upsert: true,
      }
    });
  }

  if (ops.length) {
    // ordered:false → continue on duplicate between ops
    await QuestInstance.bulkWrite(ops, { ordered: false });
  }

  // Return final set
  return QuestInstance
    .find({ dateKey: today, clusterKey })
    .sort({ sectionKey: 1, createdAt: 1 })
    .lean();
}

module.exports = { ensureTodayBodyQuests, pickTemplateForSubsection };
