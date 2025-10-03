// server/models/QuestTemplate.js
const mongoose = require("mongoose");
const { Schema } = mongoose;

const questTemplateSchema = new Schema({
  clusterKey: { type: String, required: true },       // "Body"
  sectionKey: { type: String, required: true },
  subsectionKey: { type: String, required: true },

  title: { type: String, required: true },
  note: { type: String, default: "" },
  reason: { type: String, default: "" },

  baseXP: { type: Number, default: 10 },
  difficulty: { type: String, default: "beginner" },  // we’re seeding "beginner"
  equipmentMode: { type: String, default: "calisthenics" },
  warmupRecommended: { type: Boolean, default: false },

  // ⬇️ new (safe pruning labels)
  slug:    { type: String, index: true },             // stable ID we control in seed
  seedTag: { type: String, index: true },             // e.g. "seed:v1:body:beginner:calis"
}, { timestamps: true });

questTemplateSchema.index({ clusterKey: 1, sectionKey: 1, subsectionKey: 1 });

module.exports = mongoose.model("QuestTemplate", questTemplateSchema);