// src/data/client.js
const BASE = import.meta.env.VITE_API_BASE || "http://localhost:3001";

async function asJson(res) {
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      if (data?.error?.message) msg = data.error.message;
    } catch {}
    throw new Error(msg);
  }
  return res.json();
}

async function api(path, { method = "GET", headers, body, signal } = {}) {
  const opts = {
    method,
    headers: { "Content-Type": "application/json", ...(headers || {}) },
    signal,
  };
  if (body != null) opts.body = JSON.stringify(body);
  const res = await fetch(`${BASE}${path}`, opts);
  return asJson(res);
}

// --- Profile ---
export function getProfile(signal) {
  return api("/api/profile", { signal });
}

// --- Body cluster (progress + daily spins) ---
export function getBody(signal) {
  return api("/api/body", { signal });
}
export function getDaily(signal) {
  return api("/api/body/daily", { signal });
}
export function getRecent(signal, { limit = 10 } = {}) {
  return api(`/api/body/recent?limit=${encodeURIComponent(limit)}`, { signal });
}

// --- Quests (Body) ---
export function getQuestsToday(signal) {
  return api("/api/quests/today?cluster=Body", { signal });
}
export function rerollQuest(questId, signal) {
  return api("/api/quests/reroll", { method: "POST", body: { questId }, signal });
}
export function completeBodyQuest({ questId, tier = "basic", notes = "" }, signal) {
  return api("/api/body/complete", { method: "POST", body: { questId, tier, notes }, signal });
}
export function acceptQuestApi(questId, accept = true, signal) {
  return api(`/api/quests/accept`, { method: "POST", body: { questId, accept }, signal });
}
export function pinQuestApi(questId, pin = true, signal) {
  return api(`/api/quests/pin`, { method: "POST", body: { questId, pin }, signal });
}

// --- History ---
export function getHistorySessions({
  cluster = "Body",
  from,
  to,
  q = "",
  page = 1,
  limit = 50,
} = {}, signal) {
  const u = new URL(`${BASE}/api/history/sessions`);
  if (cluster) u.searchParams.set("cluster", cluster);
  if (from)    u.searchParams.set("from", from);
  if (to)      u.searchParams.set("to", to);
  if (q)       u.searchParams.set("q", q);
  u.searchParams.set("page", String(page));
  u.searchParams.set("limit", String(limit));
  return asJson(fetch(u.toString(), { signal }));
}