const { DateTime } = require("luxon");
const { TZ } = require("../config/body");

// Current time in the app’s timezone
function nowTZ() {
  return DateTime.now().setZone(TZ);
}

// Simple local-day key like 2025-10-02 (always in TZ)
function dateKey(d = nowTZ()) {
  return d.toFormat("yyyy-LL-dd");
}

// Next local midnight, returned as a JS Date in UTC (safe to store/compare)
function nextLocalMidnightUTC(from = nowTZ()) {
  const next = from.plus({ days: 1 }).startOf("day");
  return new Date(next.toUTC().toISO());
}

module.exports = { nowTZ, dateKey, nextLocalMidnightUTC };