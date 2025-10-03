const { Schema, model } = require("mongoose");

const SubsectionSchema = new Schema({
  clusterKey: { type: String, required: true, index: true }, // "Body"
  sectionKey: { type: String, required: true, index: true }, // "strength"
  key:   { type: String, required: true },                   // "push"
  name:  { type: String, required: true },
  order: { type: Number, default: 0 }
}, { timestamps: true });

SubsectionSchema.index({ clusterKey: 1, sectionKey: 1, key: 1 }, { unique: true });

module.exports = model("Subsection", SubsectionSchema);
