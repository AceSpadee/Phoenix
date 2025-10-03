const { Schema, model } = require("mongoose");

const SectionSchema = new Schema({
  clusterKey: { type: String, required: true, index: true }, // "Body"
  key:   { type: String, required: true },                   // e.g. "strength"
  name:  { type: String, required: true },                   // e.g. "Strength"
  level: { type: Number, default: 1, min: 1 },
  xpPct: { type: Number, default: 0, min: 0, max: 100 },
  order: { type: Number, default: 0 }
}, { timestamps: true });

SectionSchema.index({ clusterKey: 1, key: 1 }, { unique: true });

module.exports = model("Section", SectionSchema);
