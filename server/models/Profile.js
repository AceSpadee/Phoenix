const { Schema, model } = require("mongoose");

const SpinsSchema = new Schema({
  left:   { type: Number, default: 2, min: 0 },
  resetAt:{ type: Date } // UTC timestamp for next LA midnight
}, { _id: false });

const PreferencesBodySchema = new Schema({
  equipmentMode: { type: String, enum: ["calisthenics","equipment"], default: "calisthenics" },
  preferredSectionKey: { type: String } // optional
}, { _id: false });

const ProfileSchema = new Schema({
  name:  { type: String, default: "Adventurer" },
  level: { type: Number, default: 1, min: 1 },
  rank:  { type: String, default: "Initiate" },
  theme: { type: String, enum: ["theme-aurora","theme-cyberpunk"], default: "theme-aurora" },

  // NEW: spins are per-cluster; only Body used for now
  spins: {
    Body: { type: SpinsSchema, default: () => ({ left: 2 }) }
  },

  // NEW: preferences; only body used now
  preferences: {
    body: { type: PreferencesBodySchema, default: () => ({ equipmentMode: "calisthenics" }) }
  }
}, { timestamps: true });

module.exports = model("Profile", ProfileSchema);
