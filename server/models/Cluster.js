const { Schema, model } = require("mongoose");

const ClusterSchema = new Schema({
  key:   { type: String, required: true, unique: true }, // "Body"
  name:  { type: String, required: true },               // "Body"
  level: { type: Number, default: 1, min: 1 },
  xpPct: { type: Number, default: 0, min: 0, max: 100 },
  color: { type: String, default: "#00E5A8" },
  desc:  { type: String, default: "Physical mastery" },
  built: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = model("Cluster", ClusterSchema);
