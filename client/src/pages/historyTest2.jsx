// History.jsx
import React, { useEffect, useMemo, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { getRecent } from "../data/client";

/**
 * History Page (live data)
 * - Uses /api/body/recent?limit=...&cursor=...
 * - Keeps your filters/summary/heatmap
 */

const CLUSTER_COLORS = {
  Body: "#00E5A8",
  Mind: "#FF5CC8",
  Spirit: "#7C6BFF",
  Knowledge: "#FFC542",
};

const CLUSTERS = ["Body", "Mind", "Spirit", "Knowledge"];
const STATUSES = ["Completed", "Failed", "Abandoned"]; // live data = "Completed" for now
const DATE_PRESETS = [
  { key: "7d", label: "Last 7 days", days: 7 },
  { key: "30d", label: "Last 30 days", days: 30 },
  { key: "90d", label: "Last 90 days", days: 90 },
  { key: "all", label: "All time", days: null },
];

// helpers
const startOfDay = (d) => { const x = new Date(d); x.setHours(0,0,0,0); return x; };
const toKey = (d) => startOfDay(d).toISOString().slice(0,10);
const daysAgo = (n) => { const d=new Date(); d.setDate(d.getDate()-n); d.setHours(0,0,0,0); return d; };
const between = (d, min, max) => (!min || d>=min) && (!max || d<=max);
const clamp = (v,min,max)=>Math.max(min,Math.min(max,v));
function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const bigint = parseInt(clean.length === 3 ? clean.split("").map(ch => ch + ch).join("") : clean, 16);
  const r = (bigint >> 16) & 255, g = (bigint >> 8) & 255, b = bigint & 255;
  return { r, g, b };
}
function rgba(hexOrColor, a) {
  const hex = hexOrColor.startsWith("#") ? hexOrColor : "#ffffff";
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}
const titleize = (s) => (s || "")
  .replace(/[-_]+/g, " ")
  .replace(/\b\w/g, (m) => m.toUpperCase());

// --- map API session to UI shape ---
function mapSession(s) {
  // server Session fields: { _id, clusterKey, sectionKey, subsectionKey, xpAwarded, tier, createdAt, dateKey }
  const when = s.createdAt ? new Date(s.createdAt) : new Date(`${s.dateKey}T00:00:00`);
  return {
    id: s._id || s.id,
    when,
    dateKey: s.dateKey || toKey(when),
    cluster: "Body", // for now only Body
    section: titleize(s.sectionKey || "section"),
    name: s.subsectionKey ? titleize(s.subsectionKey) : "Body Session",
    status: "Completed",
    xp: typeof s.xpAwarded === "number" ? s.xpAwarded : 0,
  };
}

export default function History() {
  const [theme] = useState("theme-aurora");
  const [preset, setPreset] = useState("30d");
  const [search, setSearch] = useState("");
  const [selClusters, setSelClusters] = useState(new Set(CLUSTERS));
  const [selStatuses, setSelStatuses] = useState(new Set(STATUSES));

  // live items + cursor
  const [items, setItems] = useState([]);     // raw mapped sessions
  const [cursor, setCursor] = useState(null); // nextCursor from server
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // Heatmap options
  const [heatMode, setHeatMode] = useState("completed"); // 'completed' | 'all'
  const [colorMode, setColorMode] = useState("auto");     // 'auto' | 'selected'

  // initial load
  useEffect(() => {
    const ctrl = new AbortController();
    (async () => {
      try {
        setLoading(true);
        setErr("");
        const res = await getRecent(ctrl.signal, { limit: 25 });
        const list = Array.isArray(res?.items) ? res.items : Array.isArray(res) ? res : [];
        setItems(list.map(mapSession));
        setCursor(res?.nextCursor ?? null);
      } catch (e) {
        setErr(String(e.message || e));
      } finally {
        setLoading(false);
      }
    })();
    return () => ctrl.abort();
  }, []);

  // load more (cursor)
  const loadMore = async () => {
    if (!cursor || loading) return;
    const ctrl = new AbortController();
    try {
      setLoading(true);
      const res = await getRecent(ctrl.signal, { limit: 25, cursor });
      const list = Array.isArray(res?.items) ? res.items : Array.isArray(res) ? res : [];
      setItems(prev => [...prev, ...list.map(mapSession)]);
      setCursor(res?.nextCursor ?? null);
    } catch (e) {
      setErr(String(e.message || e));
    } finally {
      setLoading(false);
    }
  };

  // date range from preset
  const range = useMemo(() => {
    if (preset === "all") return { min: null, max: null };
    const p = DATE_PRESETS.find(p => p.key===preset);
    const min = daysAgo((p?.days ?? 90)-1);
    const max = new Date(); max.setHours(23,59,59,999);
    return { min, max };
  }, [preset]);

  // filtering (works on fetched items)
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter(s => {
      const okCluster = selClusters.has(s.cluster);
      const okStatus  = selStatuses.has(s.status);
      const okDate    = between(s.when, range.min, range.max);
      const okSearch  = !q || `${s.name} ${s.section} ${s.cluster}`.toLowerCase().includes(q);
      return okCluster && okStatus && okDate && okSearch;
    });
  }, [items, selClusters, selStatuses, range, search]);

  // stats (based on filtered)
  const completed = filtered.filter(s=>s.status==="Completed");
  const totalXP = completed.reduce((a,s)=>a+s.xp,0);
  const spanDays = (() => {
    if (!range.min) {
      const oldest = items[items.length-1]?.when ?? new Date();
      const diff = Math.ceil((startOfDay(new Date()) - startOfDay(oldest)) / 86400000) + 1;
      return Math.max(1, diff);
    }
    return Math.max(1, Math.ceil((startOfDay(range.max||new Date()) - startOfDay(range.min))/86400000)+1);
  })();
  const completionRate = filtered.length ? Math.round(100*completed.length/filtered.length) : 0;
  const avgPerDay = (completed.length / spanDays).toFixed(2);

  // streaks (by completed sessions)
  function computeStreaks(list) {
    const map = new Map();
    list.forEach(s => {
      if (s.status==="Completed") map.set(s.dateKey, (map.get(s.dateKey)||0)+1);
    });
    let cur = 0;
    for (let d=0; ; d++){
      const key = toKey(daysAgo(d));
      if (map.has(key)) cur++; else break;
    }
    let best = 0, run = 0;
    for (let d=180; d>=0; d--){
      const key = toKey(daysAgo(d));
      if (map.has(key)) { run++; best = Math.max(best, run); }
      else run = 0;
    }
    return { current: cur, best };
  }
  const { current: streakCur, best: streakBest } = useMemo(()=>computeStreaks(filtered),[filtered]);

  // Heat dataset
  const heatBase = useMemo(() => (heatMode === "all" ? filtered : completed), [filtered, completed, heatMode]);

  const heat = useMemo(() => {
    const weeks = 12;
    const cells = [];
    const end = startOfDay(new Date());
    const weekday = end.getDay();
    const endAligned = new Date(end); endAligned.setDate(end.getDate() + (6 - (weekday === 0 ? 6 : weekday-1)));
    for (let w=weeks-1; w>=0; w--){
      for (let r=0; r<7; r++){
        const d = new Date(endAligned); d.setDate(d.getDate() - (w*7 + (6-r)));
        const key = toKey(d);
        const count = heatBase.filter(s=>toKey(s.when)===key).length;
        cells.push({ date: d, key, count });
      }
    }
    const max = cells.reduce((m,c)=>Math.max(m,c.count),0) || 1;
    return cells.map(c=>({ ...c, intensity: c.count===0 ? 0 : (0.25 + 0.75*c.count/max) }));
  }, [heatBase]);

  // Compare weeks
  const compareWeeks = useMemo(() => {
    const weeks = 8;
    const list = [];
    for (let w=weeks-1; w>=0; w--){
      const start = daysAgo(w*7);
      const endW  = daysAgo(w*7 - 6);
      const sum = heatBase.filter(s => between(startOfDay(s.when), startOfDay(start), startOfDay(endW))).length;
      list.push({ w, sum });
    }
    const max = Math.max(1, ...list.map(x=>x.sum));
    const last = list[list.length-1]?.sum ?? 0;
    const prev = list[list.length-2]?.sum ?? 0;
    const trend = last > prev ? "up" : last < prev ? "down" : "flat";
    return { list, max, last, prev, trend };
  }, [heatBase]);

  // UI handlers
  const toggleCluster = (c) => {
    setSelClusters(prev => {
      const next = new Set(prev);
      next.has(c) ? next.delete(c) : next.add(c);
      if (next.size===0) CLUSTERS.forEach(x=>next.add(x));
      return next;
    });
  };
  const toggleStatus = (s) => {
    setSelStatuses(prev => {
      const next = new Set(prev);
      next.has(s) ? next.delete(s) : next.add(s);
      if (next.size===0) STATUSES.forEach(x=>next.add(x));
      return next;
    });
  };
  const resetFilters = () => {
    setSelClusters(new Set(CLUSTERS));
    setSelStatuses(new Set(STATUSES));
    setPreset("30d");
    setSearch("");
    setHeatMode("completed");
    setColorMode("auto");
  };

  const downloadCSV = () => {
    const headers = ["id","date","time","cluster","section","name","status","xp"];
    const rows = filtered.map(s=>{
      const d = new Date(s.when);
      const date = toKey(d);
      const time = d.toTimeString().slice(0,5);
      return [s.id,date,time,s.cluster,s.section,s.name,s.status,s.xp];
    });
    const csv = [headers.join(","), ...rows.map(r=>r.map(v=>{
      const t = String(v).replace(/"/g,'""');
      return /[",]/.test(t) ? `"${t}"` : t;
    }).join(","))].join("\n");
    const blob = new Blob([csv], {type:"text/csv;charset=utf-8;"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "history.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  const exactlyOneSelected = selClusters.size === 1;
  const selectedCluster = exactlyOneSelected ? Array.from(selClusters)[0] : null;
  const selectedColor = selectedCluster ? CLUSTER_COLORS[selectedCluster] : null;

  return (
    <div data-bs-theme="dark" className={theme}>
      <div className="cp-bg min-vh-100">
        {/* NAVBAR */}
        <nav className="navbar navbar-dark sticky-top">
          <div className="container-xxl py-2">
            <div className="d-flex align-items-center justify-content-between gap-3">
              <div className="d-flex align-items-center gap-2">
                <div className="d-grid place-items-center border rounded-3" style={{ borderColor: "var(--line)", width: 36, height: 36, fontSize: 12 }}>
                  A
                </div>
                <span className="fs-5 fw-semibold">Ascend</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <span className="badge text-bg-dark">History</span>
              </div>
            </div>
          </div>
        </nav>

        <div className="container-xxl py-4 hp">
          <style>{`
            .hp .card { border:1px solid var(--line); border-radius:16px; background:linear-gradient(180deg, rgba(17,26,46,.9), rgba(17,26,46,.82)); box-shadow: 0 10px 30px rgba(0,0,0,.25), inset 0 0 0 1px rgba(255,255,255,.03); }
            .hp .head { font-weight:600; letter-spacing:.2px }
            .hp .sub { color: var(--muted); font-size:.92rem }
            .hp .pill { border:1px solid var(--line); border-radius:999px; padding:.18rem .6rem; font-size:.82rem; color:var(--text); background:rgba(255,255,255,.03) }
            .hp .chip { border:1px solid var(--line); border-radius:10px; padding:.26rem .6rem; font-size:.82rem; color:var(--muted); background:rgba(255,255,255,.03) }
            .hp .glass { background: rgba(255,255,255,.03); border:1px solid var(--line); border-radius:12px }
            .hp .btn-ghost { background:rgba(255,255,255,.03); border:1px solid var(--line); }
            .hp .btn-ghost.active, .hp .btn-toggle.active { border-color: var(--accent); }
            .hp .segbar { height:10px; border-radius:999px; border:1px solid var(--line); background:rgba(255,255,255,.06); overflow:hidden }
            .hp .segbar > div { height:100%; }
            .hp .heat { display:grid; grid-template-columns: repeat(12, 14px); gap:6px; }
            .hp .heat-col { display:grid; grid-template-rows: repeat(7, 14px); gap:6px; }
            .hp .heat-cell { width:14px; height:14px; border-radius:3px; border:1px solid var(--line); background: rgba(255,255,255,.06); }
            .hp .timeline .item { border:1px solid var(--line); border-radius:12px; padding:.6rem .75rem; background: rgba(255,255,255,.03); }
            .hp .badge-status { border:1px solid var(--line); background:rgba(255,255,255,.05); }
            .hp .pill-cluster { border:1px solid var(--line); background:rgba(255,255,255,.04); }
            .hp .pill-cluster[aria-label="Body"] { color:${CLUSTER_COLORS.Body}; border-color:${rgba(CLUSTER_COLORS.Body,.5)}; background:${rgba(CLUSTER_COLORS.Body,.08)}; }
            .hp .pill-cluster[aria-label="Mind"] { color:${CLUSTER_COLORS.Mind}; border-color:${rgba(CLUSTER_COLORS.Mind,.5)}; background:${rgba(CLUSTER_COLORS.Mind,.08)}; }
            .hp .pill-cluster[aria-label="Spirit"] { color:${CLUSTER_COLORS.Spirit}; border-color:${rgba(CLUSTER_COLORS.Spirit,.5)}; background:${rgba(CLUSTER_COLORS.Spirit,.08)}; }
            .hp .pill-cluster[aria-label="Knowledge"] { color:${CLUSTER_COLORS.Knowledge}; border-color:${rgba(CLUSTER_COLORS.Knowledge,.5)}; background:${rgba(CLUSTER_COLORS.Knowledge,.08)}; }
            @media (max-width: 576px){ .hp .heat { grid-template-columns: repeat(12, 12px); } .hp .heat-col { grid-template-rows: repeat(7, 12px); } .hp .heat-cell { width:12px; height:12px; } }
            .hp .btn-toggle { border:1px solid var(--line); background:rgba(255,255,255,.03); }
            .hp .btn-toggle:disabled { opacity:.5; cursor:not-allowed; }
            .hp .spark { display:flex; align-items:flex-end; gap:6px; height:36px; }
            .hp .spark-bar { width:16px; border-radius:4px 4px 0 0; border:1px solid var(--line); background:rgba(255,255,255,.06); }
          `}</style>

          {/* FILTERS */}
          <div className="card p-3">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
              <div className="head">History</div>
              <div className="d-flex gap-2">
                <button className="btn btn-sm btn-outline-secondary btn-ghost" onClick={downloadCSV}>Export CSV</button>
                <button className="btn btn-sm btn-outline-secondary btn-ghost" onClick={resetFilters}>Reset</button>
              </div>
            </div>

            <div className="row g-3 mt-1">
              {/* Clusters */}
              <div className="col-12 col-lg-4">
                <div className="sub mb-1">Clusters</div>
                <div className="d-flex flex-wrap gap-2">
                  {CLUSTERS.map(c=>{
                    const on = selClusters.has(c);
                    return (
                      <button key={c} className={`btn btn-sm btn-outline-secondary btn-ghost ${on?"active":""}`} onClick={()=>toggleCluster(c)}>
                        <span className="d-inline-block rounded-pill px-2 py-1 pill-cluster" aria-label={c}>{c}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Status */}
              <div className="col-12 col-lg-3">
                <div className="sub mb-1">Status</div>
                <div className="d-flex flex-wrap gap-2">
                  {STATUSES.map(s=>{
                    const on = selStatuses.has(s);
                    return (
                      <button key={s} className={`btn btn-sm btn-outline-secondary btn-ghost ${on?"active":""}`} onClick={()=>toggleStatus(s)}>
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Range */}
              <div className="col-12 col-lg-3">
                <div className="sub mb-1">Date range</div>
                <div className="d-flex flex-wrap gap-2">
                  {DATE_PRESETS.map(p=>(
                    <button key={p.key} className={`btn btn-sm btn-outline-secondary btn-ghost ${preset===p.key?"active":""}`} onClick={()=>setPreset(p.key)}>
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Search */}
              <div className="col-12 col-lg-2">
                <div className="sub mb-1">Search</div>
                <input
                  className="form-control form-control-sm bg-dark text-light border-secondary"
                  placeholder="Name / section…"
                  value={search}
                  onChange={(e)=>setSearch(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* SUMMARY */}
          <div className="row g-4 mt-4">
            <div className="col-12 col-lg-7">
              <div className="card p-4 h-100">
                <div className="d-flex justify-content-between align-items-center">
                  <div className="head">Summary</div>
                  <div className="sub">{filtered.length} entries</div>
                </div>

                <div className="row g-3 mt-1">
                  <div className="col-6 col-md-4"><div className="glass p-3"><div className="sub">Completed</div><div className="fw-semibold">{completed.length}</div></div></div>
                  <div className="col-6 col-md-4"><div className="glass p-3"><div className="sub">Completion</div><div className="fw-semibold">{completionRate}%</div></div></div>
                  <div className="col-6 col-md-4"><div className="glass p-3"><div className="sub">Avg / Day</div><div className="fw-semibold">{avgPerDay}</div></div></div>
                  <div className="col-6 col-md-4"><div className="glass p-3"><div className="sub">XP Gained</div><div className="fw-semibold">{totalXP}</div></div></div>
                  <div className="col-6 col-md-4"><div className="glass p-3"><div className="sub">Current Streak</div><div className="fw-semibold">{streakCur} days</div></div></div>
                  <div className="col-6 col-md-4"><div className="glass p-3"><div className="sub">Best Streak</div><div className="fw-semibold">{streakBest} days</div></div></div>
                </div>

                <div className="sub mt-3">By cluster</div>
                <div className="segbar mt-1">
                  <div className="d-flex" style={{ width: "100%" }}>
                    {CLUSTERS.map(c=>{
                      const count = completed.filter(s=>s.cluster===c).length;
                      const pct = completed.length ? (count / completed.length) : 0;
                      return (
                        <div key={c} style={{ width: `${pct*100}%`, background: rgba(CLUSTER_COLORS[c], 0.9) }} title={`${c}: ${count} completed`} />
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* HEATMAP + COMPARE WEEKS */}
            <div className="col-12 col-lg-5">
              <div className="card p-4 h-100">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                  <div className="head">Activity (12 weeks)</div>
                  <div className="d-flex align-items-center gap-2">
                    <div className="sub me-1">Mode</div>
                    <div className="btn-group btn-group-sm">
                      <button className={`btn btn-toggle ${heatMode==='completed'?'active':''}`} onClick={()=>setHeatMode('completed')}>Completed</button>
                      <button className={`btn btn-toggle ${heatMode==='all'?'active':''}`} onClick={()=>setHeatMode('all')}>All</button>
                    </div>
                    <div className="sub ms-2 me-1">Color</div>
                    <div className="btn-group btn-group-sm">
                      <button className={`btn btn-toggle ${colorMode==='auto'?'active':''}`} onClick={()=>setColorMode('auto')}>Auto</button>
                      <button
                        className={`btn btn-toggle ${colorMode==='selected'?'active':''}`}
                        onClick={()=>setColorMode('selected')}
                        disabled={selClusters.size!==1}
                        title={selClusters.size===1 ? `Use ${Array.from(selClusters)[0]} color` : "Select exactly 1 cluster"}
                      >
                        Selected
                      </button>
                    </div>
                  </div>
                </div>

                <div className="heat mt-3">
                  {Array.from({length:12}).map((_,col)=>(
                    <div className="heat-col" key={col}>
                      {heat.slice(col*7, col*7+7).map((cell, idx)=> {
                        const intensity = cell.intensity;
                        let bg, border;
                        if (colorMode==='selected' && selClusters.size===1 && selectedColor) {
                          bg = intensity === 0 ? "rgba(255,255,255,.06)" : rgba(selectedColor, intensity);
                          border = intensity === 0 ? "var(--line)" : rgba("#ffffff", .25);
                        } else {
                          bg = intensity === 0
                            ? "rgba(255,255,255,.06)"
                            : `linear-gradient(180deg, ${rgba("#ff79f6", intensity)}, ${rgba("#6ad7ff", intensity)})`;
                          border = intensity === 0 ? "var(--line)" : rgba("#ffffff", .25);
                        }
                        return (
                          <div
                            key={cell.key+"-"+idx}
                            className="heat-cell"
                            title={`${cell.key} • ${cell.count} ${heatMode==='completed'?'completed':'sessions'}`}
                            style={{ background: bg, borderColor: border }}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>

                <div className="d-flex justify-content-between align-items-center mt-3">
                  <div className="sub">Compare weeks ({heatMode})</div>
                  <div className="sub">
                    {compareWeeks.last}{compareWeeks.trend==="up"?" ▲":compareWeeks.trend==="down"?" ▼":"  "} vs {compareWeeks.prev}
                  </div>
                </div>
                <div className="spark mt-1">
                  {compareWeeks.list.map((w,i)=>{
                    const h = compareWeeks.max ? Math.max(4, Math.round(32 * (w.sum / compareWeeks.max))) : 4;
                    const isLast = i === compareWeeks.list.length - 1;
                    const colorStyle =
                      (colorMode==='selected' && selClusters.size===1 && selectedColor)
                        ? { background: rgba(selectedColor, 0.9), borderColor: rgba(selectedColor, 0.9) }
                        : { background: `linear-gradient(180deg, ${rgba("#ff79f6", 0.9)}, ${rgba("#6ad7ff", 0.9)})`, borderColor: "rgba(255,255,255,.25)" };
                    return (
                      <div
                        key={i}
                        className="spark-bar"
                        title={`Week -${compareWeeks.list.length-1-i}: ${w.sum} ${heatMode==='completed'?'completed':'sessions'}`}
                        style={{ height: h, ...(isLast ? colorStyle : {}) }}
                      />
                    );
                  })}
                </div>
                <div className="sub mt-2">Daily reset at 12:00 AM.</div>
              </div>
            </div>
          </div>

          {/* TIMELINE */}
          <div className="card p-4 mt-4">
            <div className="d-flex justify-content-between align-items-center">
              <div className="head">Timeline</div>
              <div className="sub">Newest first</div>
            </div>

            {err && <div className="glass p-2 mt-2 text-danger small">Error: {err}</div>}
            {!err && items.length === 0 && !loading && (
              <div className="glass p-2 mt-2 text-secondary small">No sessions yet.</div>
            )}

            <div className="timeline mt-3">
              <div className="row g-3">
                {filtered.map(s=>(
                  <div className="col-12" key={s.id}>
                    <div className="item d-flex align-items-center justify-content-between gap-2">
                      <div className="d-flex align-items-center gap-3">
                        <span className="pill pill-cluster" aria-label={s.cluster}>{s.cluster}</span>
                        <div>
                          <div className="fw-semibold">{s.name}</div>
                          <div className="sub">
                            {s.section} • {toKey(s.when)} • {String(s.when).slice(16,21)}
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <span className={`badge badge-status text-bg-dark`}>{s.status}</span>
                        <span className="pill">{s.xp ? `+${s.xp} XP` : "—"}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="d-grid mt-3">
                <button
                  className="btn btn-outline-secondary btn-ghost"
                  disabled={!cursor || loading}
                  onClick={loadMore}
                >
                  {loading ? "Loading…" : (cursor ? "Load more" : "No more")}
                </button>
              </div>

              {!filtered.length && items.length > 0 && (
                <div className="sub mt-3">No entries match your filters.</div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
