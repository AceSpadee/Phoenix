// History.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

/**
 * History Page (single file)
 * - Filters: Clusters, Status, Date range, Search
 * - Summary: totals, completion rate, avg/day, streaks, XP
 * - Heatmap: 12 weeks, toggles (Completed vs All) + Color (Auto vs Selected) + Legend
 * - Compare Weeks: tiny bars (same mode as heatmap)
 * - Timeline list (infinite scroll)
 * - Saved Views: save/load/delete current filters & view options (localStorage)
 */

/* ----------------------------- */
/* Cluster color palette         */
/* ----------------------------- */
const CLUSTER_COLORS = {
  Body: "#00E5A8",       // neon teal — physical vitality
  Mind: "#FF5CC8",       // neon magenta — cognition/focus
  Spirit: "#7C6BFF",     // indigo/violet — composure/will
  Knowledge: "#FFC542",  // amber/gold — wisdom/learning
};

const CLUSTERS = ["Body", "Mind", "Spirit", "Knowledge"];
const STATUSES = ["Completed", "Failed", "Abandoned"];
const DATE_PRESETS = [
  { key: "7d", label: "Last 7 days", days: 7 },
  { key: "30d", label: "Last 30 days", days: 30 },
  { key: "90d", label: "Last 90 days", days: 90 },
  { key: "all", label: "All time", days: null },
];

const VIEWS_KEY = "ascend.history.views";

/* ----------------------------- */
/* Helpers                       */
/* ----------------------------- */
const startOfDay = (d) => { const x = new Date(d); x.setHours(0,0,0,0); return x; };
const toKey = (d) => startOfDay(d).toISOString().slice(0,10); // YYYY-MM-DD
const daysAgo = (n) => { const d=new Date(); d.setDate(d.getDate()-n); d.setHours(0,0,0,0); return d; };
const between = (d, min, max) => (!min || d>=min) && (!max || d<=max);
const clamp = (v,min,max)=>Math.max(min,Math.min(max,v));

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const bigint = parseInt(clean.length === 3 ? clean.split("").map(ch => ch + ch).join("") : clean, 16);
  const r = (bigint >> 16) & 255, g = (bigint >> 8) & 255, b = bigint & 255;
  return { r, g, b };
}
function rgba(hex, a) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

/* ----------------------------- */
/* Mock data (wireframe)         */
/* ----------------------------- */
function seededRandom(seed) {
  let t = seed % 2147483647;
  return () => (t = (t * 48271) % 2147483647) / 2147483647;
}

function makeMockSessions() {
  const rand = seededRandom(1337);
  const names = [
    "Push-up Ladder","Mobility Flow","Breath Focus","Deep Work Sprint",
    "Balance Line","Walk 20m","Interval Run","Study Pomodoro",
    "Meditation 10m","Hydration Check","Core Stability","Shadow Practice",
    "Reading Sprint","Box Breathing","Creative Sketch","Skill Drill"
  ];
  const sectionsByCluster = {
    Body: [
      "Strength","Endurance","Agility","Flexibility & Mobility",
      "Balance & Stability","Performance","Specialized Skills",
      "Health & Vitality","Integrated Mastery / Capstone"
    ],
    Mind: ["Focus","Mindfulness","Discipline","Cognitive Flexibility","Stress Regulation","Deep Work"],
    Spirit: ["Willpower","Resilience","Calm","Breathwork","Grit","Presence"],
    Knowledge: ["Learning","Study Systems","Problem-Solving","Creativity","Communication","Domain Mastery"],
  };

  const out = [];
  for (let i=0;i<60;i++){
    const cluster = CLUSTERS[Math.floor(rand()*CLUSTERS.length)];
    const secs = sectionsByCluster[cluster];
    const section = secs[Math.floor(rand()*secs.length)];
    const status = STATUSES[Math.floor(rand()*STATUSES.length)];
    const delta = Math.floor(rand()*18)+3; // +3..20 xp
    const days = Math.floor(rand()*45); // within last 45 days
    const when = new Date(); when.setDate(when.getDate()-days);
    when.setHours(Math.floor(rand()*18)+6, Math.floor(rand()*60), 0, 0); // 06:00-23:59

    out.push({
      id: `S${i+1}`,
      when,
      dateKey: toKey(when),
      cluster,
      section,
      name: names[Math.floor(rand()*names.length)],
      status,
      xp: status==="Completed" ? delta : 0,
    });
  }
  out.sort((a,b)=>b.when - a.when);
  return out;
}

/* ----------------------------- */
/* Component                     */
/* ----------------------------- */
export default function HistoryTest3() {
  const [theme] = useState("theme-aurora"); // or "theme-cyberpunk"
  const [preset, setPreset] = useState("30d");
  const [search, setSearch] = useState("");
  const [selClusters, setSelClusters] = useState(new Set(CLUSTERS));  // all on
  const [selStatuses, setSelStatuses] = useState(new Set(STATUSES));  // all on

  // timeline pagination (for infinite scroll)
  const [page, setPage] = useState(1);
  const pageSize = 12;
  const sentinelRef = useRef(null);
  const ioBusyRef = useRef(false);

  // Heatmap options
  const [heatMode, setHeatMode] = useState("completed"); // 'completed' | 'all'
  const [colorMode, setColorMode] = useState("auto");     // 'auto' | 'selected'

  // Saved views
  const [views, setViews] = useState([]);
  const [viewName, setViewName] = useState("");
  const [selectedViewId, setSelectedViewId] = useState("");

  // mock data once
  const [sessions] = useState(() => makeMockSessions());

  // load saved views
  useEffect(() => {
    try {
      const raw = localStorage.getItem(VIEWS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setViews(parsed);
      }
    } catch {}
  }, []);

  // date range from preset
  const range = useMemo(() => {
    if (preset === "all") return { min: null, max: null };
    const p = DATE_PRESETS.find(p => p.key===preset);
    const min = daysAgo((p?.days ?? 90)-1);
    const max = new Date(); max.setHours(23,59,59,999);
    return { min, max };
  }, [preset]);

  // filtering
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sessions.filter(s => {
      const okCluster = selClusters.has(s.cluster);
      const okStatus  = selStatuses.has(s.status);
      const okDate    = between(s.when, range.min, range.max);
      const okSearch  = !q || `${s.name} ${s.section} ${s.cluster}`.toLowerCase().includes(q);
      return okCluster && okStatus && okDate && okSearch;
    });
  }, [sessions, selClusters, selStatuses, range, search]);

  // stats (based on filtered)
  const completed = filtered.filter(s=>s.status==="Completed");
  const totalXP = completed.reduce((a,s)=>a+s.xp,0);
  const spanDays = (() => {
    if (!range.min) {
      const oldest = sessions[sessions.length-1]?.when ?? new Date();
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

  // pagination + infinite scroll
  useEffect(() => {
    setPage(1); // reset when filters change significantly
  }, [preset, search, selClusters, selStatuses]);

  const paged = useMemo(() => filtered.slice(0, page*pageSize), [filtered, page, pageSize]);
  const hasMore = paged.length < filtered.length;

  useEffect(() => {
    if (!sentinelRef.current) return;
    const io = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (!entry?.isIntersecting) return;
      if (!hasMore) return;
      if (ioBusyRef.current) return;
      ioBusyRef.current = true;
      // soft debounce
      setTimeout(() => { setPage(p => p + 1); ioBusyRef.current = false; }, 80);
    }, { rootMargin: "200px 0px 0px 0px" });
    io.observe(sentinelRef.current);
    return () => io.disconnect();
  }, [hasMore, sentinelRef]);

  // Heatmap dataset depending on heatMode
  const heatBase = useMemo(() => {
    if (heatMode === "all") return filtered;
    return completed; // completed only
  }, [filtered, completed, heatMode]);

  // heatmap (12 weeks, Mon-Sun rows)
  const heat = useMemo(() => {
    const weeks = 12;
    const cells = [];
    const end = startOfDay(new Date());
    const weekday = end.getDay(); // 0 Sun..6 Sat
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
    return cells.map(c=>({ ...c, intensity: c.count===0 ? 0 : (0.25 + 0.75*c.count/max), max }));
  }, [heatBase]);

  // legend metrics
  const heatMax = heat.reduce((m,c)=>Math.max(m,c.count),0) || 0;
  const heatMid = heatMax ? Math.ceil(heatMax/2) : 0;

  // Compare weeks (same mode as heatmap): last 8 weeks totals
  const compareWeeks = useMemo(() => {
    const weeks = 8;
    const end = startOfDay(new Date());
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
    setPage(1);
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

  // Saved Views: save / load / delete
  function collectViewConfig() {
    return {
      preset,
      search,
      clusters: Array.from(selClusters),
      statuses: Array.from(selStatuses),
      heatMode,
      colorMode,
    };
  }
  function applyViewConfig(cfg) {
    setPreset(cfg.preset ?? "30d");
    setSearch(cfg.search ?? "");
    setSelClusters(new Set(Array.isArray(cfg.clusters) && cfg.clusters.length ? cfg.clusters : CLUSTERS));
    setSelStatuses(new Set(Array.isArray(cfg.statuses) && cfg.statuses.length ? cfg.statuses : STATUSES));
    setHeatMode(cfg.heatMode ?? "completed");
    setColorMode(cfg.colorMode ?? "auto");
    setPage(1);
  }
  function persistViews(next) {
    setViews(next);
    try { localStorage.setItem(VIEWS_KEY, JSON.stringify(next)); } catch {}
  }
  const saveCurrentView = () => {
    const name = viewName.trim();
    if (!name) return;
    const cfg = collectViewConfig();
    const id = "v_" + Date.now();
    const next = [...views, { id, name, cfg }];
    persistViews(next);
    setSelectedViewId(id);
    setViewName("");
  };
  const applySelectedView = () => {
    const v = views.find(v => v.id === selectedViewId);
    if (!v) return;
    applyViewConfig(v.cfg);
  };
  const deleteSelectedView = () => {
    const idx = views.findIndex(v => v.id === selectedViewId);
    if (idx < 0) return;
    const next = [...views.slice(0, idx), ...views.slice(idx+1)];
    persistViews(next);
    setSelectedViewId(next[0]?.id ?? "");
  };

  // color helper for heat cells & spark bars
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
              <div className="d-none d-md-flex align-items-center gap-2"></div>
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

            /* Toggles */
            .hp .btn-toggle { border:1px solid var(--line); background:rgba(255,255,255,.03); }
            .hp .btn-toggle:disabled { opacity:.5; cursor:not-allowed; }

            /* Sparkline */
            .hp .spark { display:flex; align-items:flex-end; gap:6px; height:36px; }
            .hp .spark-bar { width:16px; border-radius:4px 4px 0 0; border:1px solid var(--line); background:rgba(255,255,255,.06); }

            /* Legend */
            .hp .legend { display:flex; align-items:center; gap:10px; }
            .hp .legend .box { width:22px; height:12px; border-radius:4px; border:1px solid var(--line); background: rgba(255,255,255,.06); }
            .hp .legend .lbl { font-size:.8rem; color: var(--muted); }
            .hp .legend .sep { width:6px; height:1px; background: var(--line); }
          `}</style>

          {/* FILTERS */}
          <div className="card p-3">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
              <div className="head">History</div>

              {/* Saved Views */}
              <div className="d-flex flex-wrap align-items-center gap-2 ms-auto">
                <input
                  className="form-control form-control-sm bg-dark text-light border-secondary"
                  style={{ width: 160 }}
                  placeholder="Name this view"
                  value={viewName}
                  onChange={(e)=>setViewName(e.target.value)}
                />
                <button className="btn btn-sm btn-outline-secondary btn-ghost" onClick={saveCurrentView} title="Save current filters & view options">Save</button>

                <select
                  className="form-select form-select-sm bg-dark text-light border-secondary"
                  style={{ width: 180 }}
                  value={selectedViewId}
                  onChange={(e)=>setSelectedViewId(e.target.value)}
                >
                  <option value="">Saved views…</option>
                  {views.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                </select>
                <button className="btn btn-sm btn-outline-secondary btn-ghost" onClick={applySelectedView} disabled={!selectedViewId}>Apply</button>
                <button className="btn btn-sm btn-outline-secondary btn-ghost" onClick={deleteSelectedView} disabled={!selectedViewId}>Delete</button>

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
                    <button key={p.key} className={`btn btn-sm btn-outline-secondary btn-ghost ${preset===p.key?"active":""}`} onClick={()=>{setPreset(p.key); setPage(1);}}>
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
                  onChange={(e)=>{setSearch(e.target.value); setPage(1);}}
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
                  <div className="col-6 col-md-4">
                    <div className="glass p-3">
                      <div className="sub">Completed</div>
                      <div className="fw-semibold">{completed.length}</div>
                    </div>
                  </div>
                  <div className="col-6 col-md-4">
                    <div className="glass p-3">
                      <div className="sub">Completion</div>
                      <div className="fw-semibold">{completionRate}%</div>
                    </div>
                  </div>
                  <div className="col-6 col-md-4">
                    <div className="glass p-3">
                      <div className="sub">Avg / Day</div>
                      <div className="fw-semibold">{avgPerDay}</div>
                    </div>
                  </div>
                  <div className="col-6 col-md-4">
                    <div className="glass p-3">
                      <div className="sub">XP Gained</div>
                      <div className="fw-semibold">{totalXP}</div>
                    </div>
                  </div>
                  <div className="col-6 col-md-4">
                    <div className="glass p-3">
                      <div className="sub">Current Streak</div>
                      <div className="fw-semibold">{streakCur} days</div>
                    </div>
                  </div>
                  <div className="col-6 col-md-4">
                    <div className="glass p-3">
                      <div className="sub">Best Streak</div>
                      <div className="fw-semibold">{streakBest} days</div>
                    </div>
                  </div>
                </div>

                {/* Cluster distribution bar */}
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
                        disabled={selClusters.size !== 1}
                        title={selClusters.size===1 ? `Use ${Array.from(selClusters)[0]} color` : "Select exactly 1 cluster"}
                      >
                        Selected
                      </button>
                    </div>
                  </div>
                </div>

                {/* Heatmap grid */}
                <div className="heat mt-3" aria-label="12 week activity heatmap">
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
                            role="img"
                            aria-label={`${cell.key}, ${cell.count} ${heatMode==='completed'?'completed':'sessions'}`}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>

                {/* Legend */}
                <div className="legend mt-3">
                  <span className="lbl">Legend</span>
                  {/* 0 */}
                  <div
                    className="box"
                    title="0"
                    aria-label="Legend 0"
                    style={{ background:"rgba(255,255,255,.06)", borderColor:"var(--line)" }}
                  />
                  <span className="lbl">0</span>
                  <div className="sep" />
                  {/* mid */}
                  <div
                    className="box"
                    title={String(heatMid)}
                    aria-label={`Legend ${heatMid}`}
                    style={{
                      background: (colorMode==='selected' && selClusters.size===1 && selectedColor)
                        ? rgba(selectedColor, 0.6)
                        : `linear-gradient(180deg, ${rgba("#ff79f6", 0.6)}, ${rgba("#6ad7ff", 0.6)})`,
                      borderColor: "rgba(255,255,255,.25)"
                    }}
                  />
                  <span className="lbl">{heatMid}</span>
                  <div className="sep" />
                  {/* max */}
                  <div
                    className="box"
                    title={String(heatMax)}
                    aria-label={`Legend ${heatMax}`}
                    style={{
                      background: (colorMode==='selected' && selClusters.size===1 && selectedColor)
                        ? rgba(selectedColor, 0.95)
                        : `linear-gradient(180deg, ${rgba("#ff79f6", 0.95)}, ${rgba("#6ad7ff", 0.95)})`,
                      borderColor: "rgba(255,255,255,.35)"
                    }}
                  />
                  <span className="lbl">{heatMax}</span>
                </div>

                {/* Compare Weeks */}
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

            <div className="timeline mt-3">
              <div className="row g-3">
                {paged.map(s=>(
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

              {/* Infinite scroll sentinel */}
              <div ref={sentinelRef} style={{ height: 1 }} />

              {!filtered.length && (
                <div className="sub mt-3">No entries match your filters.</div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
