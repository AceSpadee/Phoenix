// models/QuestInstance.js
const mongoose = require("mongoose");
const { Schema } = mongoose;

const questInstanceSchema = new Schema({
  dateKey: { type: String, required: true },           // YYYY-MM-DD (local day)
  clusterKey: { type: String, required: true },        // "Body"
  sectionKey: { type: String, required: true },        // e.g., "strength"
  subsectionKey: { type: String, required: true },     // e.g., "static", "pushups", etc.

  templateId: { type: Schema.Types.ObjectId, ref: "QuestTemplate", required: true },

  title: { type: String, required: true },
  note:  { type: String, default: "" },
  reason:{ type: String, default: "" },

  baseXP: { type: Number, default: 10 },
  difficulty: { type: String, default: "beginner" },   // beginner|standard|elite (for now beginner)
  equipmentMode: { type: String, default: "calisthenics" },
  warmupRecommended: { type: Boolean, default: false },

  accepted: { type: Boolean, default: false },
  pinned:   { type: Boolean, default: false },
}, { timestamps: true });

// 🔁 keep these helpful lookups
questInstanceSchema.index({ dateKey: 1, clusterKey: 1 });
questInstanceSchema.index({ templateId: 1 });

// ✅ FIX: uniqueness must include sectionKey
questInstanceSchema.index(
  { dateKey: 1, clusterKey: 1, sectionKey: 1, subsectionKey: 1 },
  { unique: true }
);

module.exports = mongoose.model("QuestInstance", questInstanceSchema);