// server/models/Session.js
const mongoose = require("mongoose");

const SessionSchema = new mongoose.Schema({
  clusterKey: { type: String, required: true },      // "Body"
  sectionKey: { type: String, required: true },
  subsectionKey: { type: String, required: true },
  questId: { type: mongoose.Schema.Types.ObjectId, required: true },

  dateKey: { type: String, required: true },         // YYYY-MM-DD
  tier: { type: String, default: "basic" },          // basic|standard|elite
  effortAuto: { type: Number, default: 1.0 },
  xpAwarded: { type: Number, default: 0 },
  notes: { type: String, default: "" },

  createdAt: { type: Date, default: Date.now },      // NEW: used by history
});

// Indexes for speed
SessionSchema.index({ clusterKey: 1, dateKey: 1, createdAt: -1 });
SessionSchema.index({ questId: 1 });

module.exports = mongoose.model("Session", SessionSchema);