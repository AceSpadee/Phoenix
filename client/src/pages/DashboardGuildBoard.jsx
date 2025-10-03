import React, { useEffect, useMemo, useRef, useState } from "react";
import { CLUSTER_COLORS } from "../lib/colors";
import { rgba, clamp } from "../lib/utils";
import PinnedStrip from "../components/PinnedStrip";
import RadarChart from "../components/RadarChart";
import { getBody, getDaily, getQuestsToday, rerollQuest, completeBodyQuest, getRecent, acceptQuestApi, pinQuestApi } from "../data/client";

export default function DashboardGuildBoard() {
  // Live Body progress (others remain placeholder for now)
  const [body, setBody] = useState({ level: 1, xpPct: 24 });
  const [sectionsByKey, setSectionsByKey] = useState({}); // { strength: {name, level, xpPct}, ... }

  // Clusters (Body from backend; others ghost/coming soon)
  const clusters = [
    { key: "Body",      stat: "STR", built: true,  level: body.level ?? 1, xpPct: body.xpPct ?? 0, color: CLUSTER_COLORS.Body,      desc: "Physical mastery" },
    { key: "Mind",      stat: "FOC", built: false, level: 1,            xpPct: 0,                color: CLUSTER_COLORS.Mind,      desc: "Attention & cognition" },
    { key: "Spirit",    stat: "WIL", built: false, level: 1,            xpPct: 0,                color: CLUSTER_COLORS.Spirit,    desc: "Grit & composure" },
    { key: "Knowledge", stat: "INT", built: false, level: 1,            xpPct: 0,                color: CLUSTER_COLORS.Knowledge, desc: "Skills & wisdom" },
  ];

  /* -------- Overall Level Gate (clusters-only) -------- */
  const overallLevel = useMemo(() => Math.min(...clusters.map(c => c.level)), [clusters]);
  const nextOverall  = overallLevel + 1;
  const overallReqs = useMemo(() => clusters.map(c => ({
    cluster: c.key,
    current: c.level,
    target: nextOverall,
    built: c.built,
    met: c.level >= nextOverall,
    color: c.color,
    xpPct: c.xpPct,
  })), [clusters, nextOverall]);
  const overallReadyCount = overallReqs.filter(r => r.met).length;

  // Radar scale: relative | overall + Gate Ring toggle
  const [radarMode, setRadarMode] = useState("relative");
  const [showGateRing, setShowGateRing] = useState(true);
  const [glowCluster, setGlowCluster] = useState(null);

  const radarValues = useMemo(() => {
    if (radarMode === "relative") return clusters.map(c => c.xpPct);
    const scores = clusters.map(c => c.level * 100 + c.xpPct);
    const max = Math.max(1, ...scores);
    return scores.map(s => Math.round((s / max) * 100));
  }, [radarMode, clusters]);
  const radarColors = clusters.map(c => c.color);
  const radarGhosts = clusters.map(c => !c.built);
  const radarLabels = clusters.map(c => c.key);

  /* ---------------------------- */
  /* Quest Board — Today (LIVE)   */
  /* ---------------------------- */
  const [quests, setQuests] = useState([]);
  const [spinsLeft, setSpinsLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [completingId, setCompletingId] = useState(null);
  const [recent, setRecent] = useState([]);

  // Inline feedback + micro toast
  const [boardFeedback, setBoardFeedback] = useState("");
  const [toast, setToast] = useState(null);
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 1400);
  };

  // Helpers: estimated gate impact (local math for UI hint)
  const clusterByTag = useMemo(() => Object.fromEntries(clusters.map(c => [c.key, c])), [clusters]);
  const gateReqByTag = useMemo(() => Object.fromEntries(
    [["Body",2],["Mind",2],["Spirit",2],["Knowledge",2]].map(([k,v])=>[k,v])
  ), []);
  const parseXp = (xpStr) => {
    const m = (xpStr || "").match(/(\d+)/);
    return m ? parseInt(m[1], 10) : 0;
  };
  function gateImpactPercent(tag, xpStr) {
    const cluster = clusterByTag[tag];
    if (!cluster) return null;
    const built = cluster.built;
    const target = gateReqByTag[tag] || (cluster.level + 1);
    if (!built || cluster.level >= target) return null;
    const remaining = Math.max(1, 100 - cluster.xpPct);
    const xp = parseXp(xpStr);
    return clamp(Math.round((xp / remaining) * 100), 0, 100);
  }

  const togglePin = async (id) => {
    try {
      const target = quests.find(q => q.id === id);
      const next = !target?.pinned;
      await pinQuestApi(id, next);
      setQuests(qs => qs.map(q => q.id === id ? ({ ...q, pinned: next }) : q));
    } catch (e) {
      setBoardFeedback(String(e.message || e));
    }
  };

  const acceptQuest = async (id) => {
    try {
      const target = quests.find(q => q.id === id);
      if (target?.locked || target?.completed) return;
      const next = !target?.accepted;
      await acceptQuestApi(id, next);
      setGlowCluster("Body");
      setTimeout(()=>setGlowCluster(null), 850);
      showToast(next ? "Quest accepted" : "Quest unaccepted");
      setQuests(qs => qs.map(q => q.id === id ? ({ ...q, accepted: next, feedback: next ? "Logged. The guild watches." : "" }) : q));
    } catch (e) {
      setBoardFeedback(String(e.message || e));
    }
  };

  // REAL REROLL → backend
  const rerollOne = async (id) => {
    try {
      if (spinsLeft <= 0) {
        setBoardFeedback("Fate’s wheel rests until dawn.");
        return;
      }
      setBoardFeedback("");

      const res = await rerollQuest(id);
      const replaced = res.replaced;
      const newSpins = res.spinsLeft ?? spinsLeft;

      setQuests(prev => prev.map(q => {
        if (q.id !== id) return q;
        const sectionKey = replaced.sectionKey;
        const sectionName = sectionsByKey[sectionKey]?.name || sectionKey;
        return {
          ...q,
          title: replaced.title,
          note: replaced.note,
          reason: replaced.reason || `Build ${sectionName}`,
          xp: `~${replaced.baseXP} XP`,
          warmup: !!replaced.warmupRecommended,
          feedback: "Fate spins anew."
        };
      }));
      setSpinsLeft(newSpins);
      showToast("Quest rerolled");
    } catch (e) {
      const msg = String(e.message || e);
      if (/NO_ALTERNATE/i.test(msg)) {
        setBoardFeedback("No alternate quest for this subsection today.");
      } else if (/NO_SPINS/i.test(msg)) {
        setBoardFeedback("No spins left.");
      } else {
        setBoardFeedback(msg);
      }
    }
  };

  const rerollAll = () => {
    if (spinsLeft <= 0) { setBoardFeedback("Fate’s wheel rests until dawn."); return; }
    setBoardFeedback("Reroll all is not wired yet — coming soon.");
  };

  // COMPLETE → backend
  const completeOne = async (id) => {
    try {
      setCompletingId(id);
      const res = await completeBodyQuest({ questId: id, tier: "basic" });
      if (res.cluster) {
        setBody({ level: res.cluster.level ?? 1, xpPct: res.cluster.xpPct ?? 0 });
      }
      if (Array.isArray(res.sections)) {
        const next = {};
        for (const s of res.sections) next[s.key] = { name: s.name, level: s.level ?? 1, xpPct: s.xpPct ?? 0 };
        setSectionsByKey(next);
      }
      setQuests(prev => prev.map(q => {
        if (q.id !== id) return q;
        const award = res?.session?.xpAwarded;
        const awardedText = typeof award === "number" ? `Awarded +${award} XP` : "Completed!";
        const reducedNote = res.reduced ? " (reduced for repeat today)" : "";
        return { ...q, completed: true, feedback: `${awardedText}${reducedNote}` };
      }));
      if (Array.isArray(res.unlocked) && res.unlocked.length) {
        showToast(res.unlocked.map(u => u.name).join(", "));
      } else {
        showToast("Quest completed");
      }
    } catch (e) {
      setBoardFeedback(String(e.message || e));
    } finally {
      setCompletingId(null);
    }
  };

  // Load Body sections, daily spins, and today's quests
  useEffect(() => {
    const ctrl = new AbortController();
    (async () => {
      try {
        setLoading(true);
        setError("");

        // ⬇️ Now fetching 4 things (added getRecent)
        const [bodyRes, dailyRes, questsRes, recentRes] = await Promise.all([
          getBody(ctrl.signal),
          getDaily(ctrl.signal),
          getQuestsToday(ctrl.signal),
          getRecent(ctrl.signal),
        ]);

        // Body + sections
        if (bodyRes.cluster) {
          setBody({ level: bodyRes.cluster.level ?? 1, xpPct: bodyRes.cluster.xpPct ?? 0 });
        }
        const secMap = {};
        for (const s of bodyRes.sections || []) {
          secMap[s.key] = { name: s.name, level: s.level ?? 1, xpPct: s.xpPct ?? 0 };
        }
        setSectionsByKey(secMap);

        // Daily spins
        setSpinsLeft(dailyRes.spinsLeft ?? 0);

        // Today's quests
        const mappedQuests = (questsRes || []).map(q => mapQuest(q, secMap));
        setQuests(mappedQuests);

        // ⬇️ ADD THIS BLOCK: map recent sessions and set state
        const recentMapped = Array.isArray(recentRes)
          ? recentRes.map((s) => ({
              id: s._id || s.id || `${s.dateKey}-${s.subsectionKey}`,
              sectionKey: s.sectionKey,
              subsectionKey: s.subsectionKey,
              xpAwarded: s.xpAwarded,
              tier: s.tier,
            }))
          : [];
        setRecent(recentMapped);

      } catch (err) {
        console.error(err);
        setError(String(err?.message || err));
      } finally {
        setLoading(false);
      }
    })();
    return () => ctrl.abort();
  }, []);

  // Map a QuestInstance to the UI card shape
  function mapQuest(q, sections) {
    const sectionName = sections[q.sectionKey]?.name || q.sectionKey;
    return {
      id: String(q._id),
      tag: "Body",
      title: q.title,
      note: q.note,
      xp: `~${q.baseXP} XP`,
      reason: q.reason || `Build ${sectionName}`,
      locked: false,
      pinned: !!q.pinned,        // NEW
      accepted: !!q.accepted,    // NEW
      completed: !!q.completed,  // NEW
      warmup: !!q.warmupRecommended,
      _raw: q
    };
  }

  /* -----------------------------
     MAIN QUEST GATE (real data)
     Priority sections = 3 weakest
  ------------------------------ */
  const sectionsList = useMemo(() => {
    // [{key, name, level, xpPct}, ...]
    return Object.entries(sectionsByKey).map(([key, s]) => ({
      key, name: s.name || key, level: s.level ?? 1, xpPct: s.xpPct ?? 0
    }));
  }, [sectionsByKey]);

  const sortedSections = useMemo(() => {
    // weakest first: lower level, then lower xpPct
    return [...sectionsList].sort((a, b) =>
      (a.level - b.level) || (a.xpPct - b.xpPct) || a.key.localeCompare(b.key)
    );
  }, [sectionsList]);

  const prioritySections = useMemo(() => sortedSections.slice(0, 3), [sortedSections]);
  const prioritySet = useMemo(() => new Set(prioritySections.map(s => s.key)), [prioritySections]);
  const bodyTargetLevel = (body.level ?? 1) + 1;

  // Main Quest focus toggle + contributes logic (now section-aware)
  const [mqFocus, setMqFocus] = useState(false);
  const [showReqs, setShowReqs] = useState(false);

  // Header jump
  const questBoardRef = useRef(null);
  const headerRef = useRef(null);
  const jumpToQuestBoard = () => questBoardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  const viewGates = () => { setShowReqs(true); jumpToQuestBoard(); };

  // Header chips
  const activeCount   = useMemo(() => quests.filter(q => q.accepted).length, [quests]);
  const pinnedCount   = useMemo(() => quests.filter(q => q.pinned).length, [quests]);
  const unlockedCount = useMemo(() => quests.filter(q => !q.locked).length, [quests]);

  const weakestBuilt = useMemo(() => {
    const built = clusters.filter(c => c.built);
    if (!built.length) return null;
    return built.reduce((min, c) => (c.xpPct < min.xpPct ? c : min), built[0]);
  }, [clusters]);

  // Reset countdown (to 12:00 AM)
  const [resetIn, setResetIn] = useState("--:--:--");
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const nextMidnight = new Date(now);
      const ms = nextMidnight.setHours(24,0,0,0) - now;
      const h = Math.floor(ms / 3600000);
      const m = Math.floor((ms % 3600000) / 60000);
      const s = Math.floor((ms % 60000) / 1000);
      const pad = (n) => String(n).padStart(2,"0");
      setResetIn(`${pad(h)}:${pad(m)}:${pad(s)}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Sticky run bar
  const [showRunBar, setShowRunBar] = useState(false);
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      setShowRunBar(!entry || !entry.isIntersecting);
    }, { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const firstAccepted = quests.find(q => q.accepted);
  const onStartRun = () => {
    jumpToQuestBoard();
    setBoardFeedback(firstAccepted ? `Starting: ${firstAccepted.title} (${firstAccepted.tag})` : "Pick a quest to begin your run.");
  };

  // Achievements + tease + boon (placeholder)
  const achievements = ["Strength L1", "First Session", "Warm-up Mastery", "Consistency Day 1", "Mobility Start"];
  const nextAchievement = { name: "Strength L2 Badge", remaining: 2 };
  const dailyBoon = "Guild Boon: +10% XP on Body quests today";

  return (
    <div className="gb">
      {/* Sticky "Start Daily Run" bar */}
      {showRunBar && (
        <div className="runbar py-2">
          <div className="container-xxl d-flex align-items-center gap-2">
            <span className="pill">Daily Run</span>
            <span className="sub">
              {firstAccepted ? <>Next up: <strong>{firstAccepted.title}</strong> ({firstAccepted.tag})</> : "Choose a quest to begin."}
            </span>
            <button className="btn btn-sm btn-primary ms-auto" onClick={onStartRun}>Start</button>
          </div>
        </div>
      )}

      {/* Micro Toast */}
      {toast && <div className="toaster">✨ {toast}</div>}

      {/* GUILD BOARD HEADER */}
      <div className="card-gb p-4 gb-header" ref={headerRef}>
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
          <div>
            <div className="head">Guild Board</div>
            <div className="sub">Prove your worth. Strengthen Body, Mind, Spirit, Knowledge.</div>

            {/* Guildmaster tip */}
            <div className="sub mt-2">
              {weakestBuilt
                ? <>Guildmaster: Your <strong>{weakestBuilt.key}</strong> needs proof. Push it toward Lv {nextOverall}.</>
                : <>Guildmaster: Awaiting trials…</>}
            </div>

            {/* === OVERALL GATE — Gate Meter === */}
            <div className="glass p-2 mt-2">
              <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
                <div className="d-flex align-items-center gap-2">
                  <span className="pill">OVERALL LEVEL</span>
                  <span className="head">Lv {overallLevel} → Lv {nextOverall}</span>
                </div>
                <span className="chip">Ready {overallReadyCount}/{clusters.length}</span>
              </div>

              <div className="gate-meter mt-2" aria-label="Overall gate readiness">
                {overallReqs.map((r)=>(
                  <div
                    key={r.cluster}
                    className="seg"
                    title={`${r.cluster}: need Lv ${r.target} • now Lv ${r.current}, ${r.xpPct}/100 XP${r.met?' • ✅ ready':''}${!r.built?' • coming soon':''}`}
                    style={{
                      borderColor: rgba(r.color, r.met ? 0.9 : 0.5),
                      background: r.met ? r.color : (r.built ? rgba(r.color, 0.15) : rgba(r.color, 0.06))
                    }}
                  />
                ))}
              </div>

              <div className="sub mt-1">
                {overallReadyCount===clusters.length
                  ? "All clusters meet the gate."
                  : <>Blockers: {overallReqs.filter(r=>!r.met).map(r=>r.cluster).join(", ") || "—"}</>}
              </div>
            </div>

            {/* Tease + Boon */}
            <div className="d-flex align-items-center gap-2 mt-2 flex-wrap">
              <span className="chip">Next unlock: <strong>{nextAchievement.name}</strong> ({nextAchievement.remaining} quests)</span>
              <span className="chip">{dailyBoon}</span>
            </div>
          </div>
        </div>

        {/* Top-right corner summary group */}
        <div className="corner-group">
          <span className="chip">Reset in {resetIn}</span>
          <span className="chip">Active: {activeCount}</span>
          <span className="chip">Pinned: {pinnedCount}</span>
          <span className="chip">Unlocked: {unlockedCount}</span>

          {/* NEW: show priority section names */}
          <span className="chip">
            Focus: {prioritySections.length ? prioritySections.map(s => s.name).slice(0,2).join(", ") : "—"}
            {prioritySections.length > 2 ? " +1" : ""}
          </span>

          <span className={`chip ${mqFocus ? "chip-on" : ""}`}>Focus Mode: {mqFocus ? "ON" : "OFF"}</span>
          <span className="chip">Spins: {spinsLeft}</span>
          <button className="btn btn-sm btn-outline-secondary btn-ghost" onClick={jumpToQuestBoard}>Open Quest Board</button>
          <button className="btn btn-sm btn-outline-secondary btn-ghost" onClick={viewGates}>View Gate</button>
        </div>
      </div>

      {/* CLUSTERS: Radar + List */}
      <div className="card-gb p-4 mt-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div className="head">Clusters</div>
          <div className="d-flex align-items-center gap-2 sub">
            Scale:
            <div className="btn-group btn-group-sm" role="group" aria-label="radar scale">
              <button className={`btn btn-outline-secondary btn-ghost ${radarMode==='relative'?'active':''}`} onClick={()=>setRadarMode('relative')}>Next Level</button>
              <button className={`btn btn-outline-secondary btn-ghost ${radarMode==='overall'?'active':''}`} onClick={()=>setRadarMode('overall')}>Overall</button>
            </div>
            <div className="form-check form-switch ms-2">
              <input className="form-check-input" type="checkbox" role="switch" id="gateRing" checked={showGateRing} onChange={(e)=>setShowGateRing(e.target.checked)} />
              <label className="form-check-label small text-secondary" htmlFor="gateRing">Gate ring</label>
            </div>
          </div>
        </div>

        <div className="row g-4 align-items-center mt-1">
          <div className="col-md-5">
            <RadarChart
              values={radarValues}
              labels={radarLabels}
              ghost={radarGhosts}
              colors={radarColors}
              infos={clusters}
              mode={radarMode}
              highlight={glowCluster}
              showGateRing={showGateRing}
            />
            <div className="text-secondary small mt-2">
              Radar shows progress to the next gate. Switch to “Overall” for lifetime scaling.
            </div>
          </div>
          <div className="col-md-7">
            <div className="row g-3">
              {clusters.map((c) => (
                <div className="col-12" key={c.key}>
                  <div className={`glass p-3 h-100 ${!c.built ? "lock" : ""}`}>
                    <div className="d-flex justify-content-between align-items-center">
                      <div className="d-flex align-items-center gap-2">
                        <span
                          className="pill"
                          style={{ borderColor: c.color, color: c.color, background: rgba(c.color, 0.10) }}
                          title={`${c.key} — Lv ${c.level} • ${c.xpPct}/100 XP`}
                        >
                          {c.key}
                        </span>
                        <span className="sub">{c.desc}</span>
                        {!c.built && <span className="chip">Coming soon</span>}
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <span className="sub">{c.stat}</span>
                        <span className="pill">Lv {c.level}</span>
                      </div>
                    </div>
                    <div className="bar mt-2" title={`XP ${c.xpPct}/100`}>
                      <div style={{
                        width: `${c.xpPct}%`,
                        background: c.color,
                        boxShadow: `0 0 12px ${rgba(c.color, 0.45)} inset`,
                      }}/>
                    </div>
                    <div className="d-flex justify-content-between mt-1">
                      <span className="sub">XP: {c.xpPct}/100</span>
                      <span className="sub">{c.xpPct}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* QUEST BOARD — Today */}
      <div className="card-gb p-4 mt-4" ref={questBoardRef}>
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <div className="head">Quest Board — Today</div>
            <div className="sub">Chosen by your guildmaster from weakest sections</div>
          </div>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <span className={`chip ${mqFocus ? "chip-on" : ""}`}>Focus Mode: {mqFocus ? "ON" : "OFF"}</span>
            {mqFocus && (
              <button className="btn btn-sm btn-outline-secondary btn-ghost" onClick={()=>setMqFocus(false)}>Clear Focus</button>
            )}
            <span className="chip" title="2 spins/day • resets at 12:00 AM">Spins left: {spinsLeft}</span>
            <button className="btn btn-sm btn-outline-secondary btn-ghost" disabled={spinsLeft<=0} onClick={rerollAll}>Reroll all</button>
            <div className="text-secondary small w-100"></div>
          </div>
          <div className="text-secondary small">2 spins/day • resets at 12:00 AM</div>
        </div>

        {/* status / errors */}
        {loading && <div className="glass p-2 mt-2 text-secondary small">Loading today’s quests…</div>}
        {!loading && error && <div className="glass p-2 mt-2 text-danger small">Error: {error}</div>}
        {!loading && !error && quests.length === 0 && (
          <div className="glass p-2 mt-2 text-secondary small">No quests available yet.</div>
        )}

        {/* MAIN QUEST banner (now section-aware) */}
        <div className="glass p-3 mt-3">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div className="d-flex align-items-center gap-2">
              <span className="pill">MAIN GATE</span>
              <span className="head">Body Lv {body.level ?? 1} → Lv {bodyTargetLevel}</span>
            </div>
            <div className="d-flex align-items-center gap-2">
              <button className="btn btn-sm btn-outline-secondary btn-ghost" onClick={()=>setMqFocus(true)}>Focus Priority Sections</button>
              <button className="btn btn-sm btn-outline-secondary btn-ghost" onClick={()=>setShowReqs(v=>!v)}>
                {showReqs ? "Hide Gate Details" : "View Gate Details"}
              </button>
            </div>
          </div>

          {/* Priority tiles */}
          <div className="row g-2 mt-2">
            {prioritySections.map((s) => (
              <div className="col-md-4" key={s.key}>
                <div className="glass p-2 mq-highlight">
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="sub">{s.name}</span>
                    <span className="pill">Lv {s.level}</span>
                  </div>
                  <div className="bar mt-2" style={{ height: 8 }}>
                    <div style={{ width: `${s.xpPct}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* All sections list */}
          {showReqs && (
            <div className="glass p-2 mt-2">
              {sortedSections.map((s) => (
                <div key={s.key} className={`d-flex align-items-center gap-2 ${prioritySet.has(s.key) ? "mq-highlight" : ""}`} style={{ borderRadius: 8, padding: ".25rem .4rem" }}>
                  <span className="pill" style={{ minWidth: 120 }}>{s.name}</span>
                  <span className="sub">Lv {s.level} → {s.level + 1}</span>
                  <div className="bar flex-grow-1" style={{ height: 8 }}>
                    <div style={{ width: `${s.xpPct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* PINNED STRIP */}
        <PinnedStrip pinned={quests.filter(q=>q.pinned)} onStart={jumpToQuestBoard} />

        {/* Board-level feedback + empty-state hints */}
        {boardFeedback && <div className="text-secondary small mt-2">{boardFeedback}</div>}
        {quests.every(q => !q.accepted) && !loading && !error && (
          <div className="glass p-2 mt-2 text-secondary small">Accept a quest to begin today’s run.</div>
        )}
        {spinsLeft === 0 && (
          <div className="text-secondary small mt-2">Rerolls reset at 12:00 AM.</div>
        )}

        {/* Quests */}
        <div className="row g-3 mt-3">
          {quests.slice(0,4).map((q) => {
            // NEW: contribute only if the quest's section is one of the priority sections
            const sectionKey = q._raw?.sectionKey;
            const contributes = sectionKey ? prioritySet.has(sectionKey) : false;
            const dim = mqFocus && !contributes;
            const impact = gateImpactPercent(q.tag, q.xp); // still a rough hint

            const disabled = q.locked || q.completed;

            return (
              <div className="col-lg-6" key={q.id}>
                <div className={`glass p-3 ${q.locked ? "lock" : ""} ${dim ? "dim" : ""} ${contributes ? "mq-highlight" : ""}`}>
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="d-flex align-items-center gap-2">
                      <span
                        className="pill"
                        style={{ borderColor: CLUSTER_COLORS[q.tag], color: CLUSTER_COLORS[q.tag], background: rgba(CLUSTER_COLORS[q.tag], 0.10) }}
                        title={`${q.tag} quest`}
                      >
                        {q.tag}
                      </span>
                      <span className="head">{q.title}</span>
                    </div>
                    <span className="sub">Reward {q.xp}</span>
                  </div>

                  {q.feedback && <div className="text-secondary small mt-1">{q.feedback}</div>}
                  {q.accepted && q.warmup && <div className="chip mt-1">⚠️ Warm-up recommended</div>}
                  {q.completed && <div className="chip mt-1">✅ Completed</div>}

                  <div className="sub mt-1">{q.note}</div>

                  <div className="d-flex gap-2 flex-wrap mt-2">
                    <span className="chip">Why: {q.reason}</span>
                    {typeof impact === "number" && (
                      <span
                        className="chip"
                        style={{ borderColor: CLUSTER_COLORS[q.tag], color: CLUSTER_COLORS[q.tag], background: rgba(CLUSTER_COLORS[q.tag], 0.12) }}
                        title="Estimated contribution toward next gate"
                      >
                        Gate +{impact}%
                      </span>
                    )}
                    {contributes && <span className="chip">Counts toward Main Gate</span>}
                  </div>

                  <div className="d-flex align-items-center gap-2 mt-2">
                    <div className="bar flex-grow-1" title="Quest progress">
                      <div style={{
                        width: q.completed ? "100%" : (q.locked ? "0%" : (q.accepted ? "40%" : "0%")),
                        background: CLUSTER_COLORS[q.tag],
                        boxShadow: `0 0 12px ${rgba(CLUSTER_COLORS[q.tag], 0.45)} inset`,
                      }} />
                    </div>
                    <div className="btn-group btn-group-sm">
                      <button className="btn btn-outline-secondary btn-ghost" disabled={q.locked || q.completed} onClick={()=>acceptQuest(q.id)}>
                        {q.completed ? "Done" : (q.accepted ? "Accepted" : "Accept")}
                      </button>
                      <button className={`btn btn-outline-secondary btn-ghost ${q.pinned?'active':''}`} disabled={q.completed} onClick={()=>togglePin(q.id)}>
                        {q.pinned ? "Pinned" : "Pin"}
                      </button>
                      <button className="btn btn-outline-secondary btn-ghost" disabled={spinsLeft<=0 || disabled} onClick={()=>rerollOne(q.id)}>
                        Reroll
                      </button>
                      <button className="btn btn-primary" disabled={disabled || completingId===q.id} onClick={()=>completeOne(q.id)}>
                        {completingId===q.id ? "Completing…" : "Complete"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {mqFocus && (
          <div className="sub mt-3">
            Focus shows quests that push the three weakest sections. Others are dimmed but still available.
          </div>
        )}
      </div>

      {/* Recent Body Sessions (compact) */}
      <div className="card-gb p-3 mt-3">
        <div className="d-flex justify-content-between align-items-center">
          <div className="head">Recent Body Sessions</div>
          <div className="sub">Most recent first</div>
        </div>
        {recent.length === 0 ? (
          <div className="text-secondary small mt-2">No sessions yet.</div>
        ) : (
          <div className="mt-2 d-flex flex-column gap-2">
            {recent.map((s) => (
              <div key={s.id} className="d-flex align-items-center justify-content-between glass p-2">
                <div className="d-flex align-items-center gap-2">
                  <span className="pill" style={{ borderColor: CLUSTER_COLORS.Body, color: CLUSTER_COLORS.Body, background: "rgba(0,229,168,.10)" }}>Body</span>
                  <span className="sub">
                    {s.sectionKey} / {s.subsectionKey}
                  </span>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <span className="chip">+{s.xpAwarded} XP</span>
                  <span className="sub">{s.tier}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Achievements */}
      <div className="card-gb p-3 mt-4">
        <div className="d-flex justify-content-between align-items-center">
          <div className="head">Recent Achievements</div>
          <div className="sub">Custom icons will arrive later</div>
        </div>
        <div className="ach-line mt-2">
          {achievements.map((a, i) => (<span className="chip" key={i}>🏅 {a}</span>))}
        </div>
      </div>
    </div>
  );
}
