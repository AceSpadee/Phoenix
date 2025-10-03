// ChallengesHub.jsx
import React, { useEffect, useMemo, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

/**
 * Challenges Hub
 * - Calm “guild foyer” with cyber-mystic hints
 * - Body (live) + Mind/Spirit/Knowledge (ghosted)
 * - Micro gate requirements under each cluster progress
 * - Body shows TWO weakest mini-quests (Accept disabled on hub)
 * - Tinted cluster headers, ambient header art, subtle animations
 * - Pinned (global), Gate Readiness (global), Recents (global)
 */

/* ----------------------------- */
/* Palette & helpers             */
/* ----------------------------- */
const CLUSTER_COLORS = {
  Body: "#00E5A8",       // neon teal — physical vitality
  Mind: "#FF5CC8",       // neon magenta — cognition/focus
  Spirit: "#7C6BFF",     // indigo/violet — composure/will
  Knowledge: "#FFC542",  // amber/gold — wisdom/learning
};

const rgba = (hex, a) => {
  const c = hex.replace("#", "");
  const n = parseInt(c.length === 3 ? c.split("").map(x=>x+x).join("") : c, 16);
  const r = (n>>16)&255, g = (n>>8)&255, b = n&255;
  return `rgba(${r},${g},${b},${a})`;
};
const randInt = (a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const msToMidnight = () => {
  const n = new Date(); const t = new Date(n);
  t.setDate(t.getDate()+1); t.setHours(0,0,0,0);
  return t - n;
};

/* ----------------------------- */
/* Body seed (live preview)      */
/* ----------------------------- */
const BODY_SECTIONS = [
  "Strength","Endurance","Agility","Flexibility & Mobility",
  "Balance & Stability","Performance","Specialized Skills",
  "Health & Vitality","Integrated Mastery / Capstone",
];

const DIFFICULTY = [
  { key:"Beginner",min:1 },{ key:"Novice",min:2 },{ key:"Intermediate",min:3 },
  { key:"Advanced",min:4 },{ key:"Athlete",min:5 },{ key:"Pro",min:6 },
  { key:"Elite",min:7 },{ key:"Master",min:8 },{ key:"Transcendent",min:9 },
];
const diffForLevel = (lvl) => DIFFICULTY.reduce((acc,t)=>lvl>=t.min?t.key:acc,"Beginner");
const XP_REWARD = { Beginner:8, Novice:10, Intermediate:12, Advanced:14, Athlete:16, Pro:18, Elite:20, Master:22, Transcendent:24 };

const MOVE_POOL = {
  Strength:{ cal:["Push-ups","Diamond Push-ups","Pike Push-ups","Tempo Squats"] },
  Endurance:{ cal:["Jog Easy Pace","Stair Intervals","Jump Rope","Walk 20m"] },
  Agility:{ cal:["Ladder Drills","Cone Shuffles","Skater Bounds"] },
  "Flexibility & Mobility":{ cal:["Hip Flexor Flow","Thoracic Opener","Hamstring Sequence"] },
  "Balance & Stability":{ cal:["Single-leg Holds","Pistol Squat Prep","Hollow/Arch"] },
  Performance:{ cal:["Broad Jumps","Bounding Series","Sprint Starts"] },
  "Specialized Skills":{ cal:["Handstand Practice","Muscle-up Progression","Pistol Squat"] },
  "Health & Vitality":{ cal:["Breath 10m","Recovery Flow","Hydration Walk"] },
  "Integrated Mastery / Capstone":{ cal:["Full-body Flow","Mixed Circuit 15m"] },
};

/* ----------------------------- */
/* Component                     */
/* ----------------------------- */
export default function ChallengesHubTest4(){
  const [theme] = useState("theme-aurora"); // or "theme-cyberpunk"

  // Demo user HUD
  const user = { name:"Your Name", rank:"Initiate", level:1 };

  // Live Body state (preview only on hub)
  const [sections] = useState(()=>BODY_SECTIONS.map(n=>({
    name:n,
    level: 1,
    xp: n==="Integrated Mastery / Capstone" ? 3 : randInt(6, 32),
  })));
  const bodyGate = useMemo(()=>Math.min(...sections.map(s=>s.level)),[sections]);
  const bodyAvg  = useMemo(()=>Math.round(sections.reduce((a,s)=>a+s.xp,0)/sections.length),[sections]);

  // Two weakest sections (by level then xp)
  const weakestSorted = useMemo(()=>[...sections].sort((a,b)=>(a.level-b.level)||(a.xp-b.xp)),[sections]);
  const weakestTwo = useMemo(()=>weakestSorted.slice(0,2),[weakestSorted]);

  // Body: micro gate requirement line
  const bodyGateRequirement = useMemo(()=>{
    const min = bodyGate;
    const need = min + 1;
    const blockers = weakestSorted.filter(s=>s.level===min).map(s=>s.name);
    if (!blockers.length) return `Next gate → push any section to Lv ${need}`;
    if (blockers.length === 1) return `Next gate → raise ${blockers[0]} to Lv ${need}`;
    const shown = blockers.slice(0,2).join(" & ");
    const tail = blockers.length>2 ? ` +${blockers.length-2} more` : "";
    return `Next gate → raise ${shown}${tail} to Lv ${need}`;
  },[bodyGate, weakestSorted]);

  // Make a mini-quest teaser for a section (cal mode)
  const makeTeaserFor = (s) => {
    const move = (MOVE_POOL[s.name]?.cal ?? ["Practice"])[0];
    const qty = s.level<=2 ? randInt(6,10) : s.level<=4 ? randInt(8,14) : randInt(10,18);
    const unit = (s.name==="Endurance" || s.name==="Health & Vitality") ? "min" : "reps";
    const diff = diffForLevel(s.level);
    const reward = XP_REWARD[diff] ?? 10;
    return { section:s.name, title:move, detail:`${qty} ${unit}`, difficulty:diff, reward, level:s.level, xp:s.xp };
  };
  const teasers = useMemo(()=>weakestTwo.map(makeTeaserFor),[weakestTwo]);

  // Ghost cluster samples
  const ghostMeta = {
    Mind:       { gate: 1, avg: 12, weakest: "Focus" },
    Spirit:     { gate: 1, avg: 10, weakest: "Willpower" },
    Knowledge:  { gate: 1, avg: 14, weakest: "Learning" },
  };

  // Global Pinned (sample)
  const pinnedGlobal = [
    { id:"P1", title:"Push-up Ladder", cluster:"Body", xp:12, diff:"Intermediate" },
    { id:"P2", title:"Deep Work Sprint", cluster:"Mind", xp:10, diff:"Beginner" },
  ];
  const pinnedByCluster = useMemo(()=>{
    const map = { Body:0, Mind:0, Spirit:0, Knowledge:0 };
    pinnedGlobal.forEach(p=>{ if(map[p.cluster]!=null) map[p.cluster]++; });
    return map;
  },[pinnedGlobal]);

  // Global Recents (sample)
  const recents = [
    { id:"R1", text:"Completed • Mobility Flow (Body) • +10 XP", when:"2h ago" },
    { id:"R2", text:"Completed • Box Breathing (Spirit) • +8 XP", when:"1d ago" },
    { id:"R3", text:"Completed • Study Pomodoro (Knowledge) • +12 XP", when:"2d ago" },
  ];

  // Global Gate Readiness rows
  const readinessRows = [
    { key:"Body",       level: bodyGate,                  pct: bodyAvg,                   state: "On track" },
    { key:"Mind",       level: ghostMeta.Mind.gate,       pct: ghostMeta.Mind.avg,       state: "Coming soon" },
    { key:"Spirit",     level: ghostMeta.Spirit.gate,     pct: ghostMeta.Spirit.avg,     state: "Coming soon" },
    { key:"Knowledge",  level: ghostMeta.Knowledge.gate,  pct: ghostMeta.Knowledge.avg,  state: "Coming soon" },
  ];

  // Header chips
  const activeAcross = 0; // when boards are live, aggregate here
  const pinnedAcross = pinnedGlobal.length;

  // Reset timer
  const [resetIn, setResetIn] = useState("");
  useEffect(()=>{
    const tick=()=>{ const ms=msToMidnight(); const h=Math.floor(ms/3600000), m=Math.floor((ms%3600000)/60000); setResetIn(`${h}h ${m}m`); };
    tick(); const id=setInterval(tick,60000); return ()=>clearInterval(id);
  },[]);

  return (
    <div data-bs-theme="dark" className={theme}>
      <div className="cp-bg min-vh-100">
        {/* NAV */}
        <nav className="navbar navbar-dark sticky-top">
          <div className="container-xxl py-2">
            <div className="d-flex align-items-center justify-content-between gap-3">
              <div className="d-flex align-items-center gap-2">
                <div className="d-grid place-items-center border rounded-3" style={{borderColor:"var(--line)",width:36,height:36,fontSize:12}}>A</div>
                <span className="fs-5 fw-semibold">Ascend</span>
              </div>
              <div className="d-none d-md-flex align-items-center gap-2"></div>
              <div className="d-flex align-items-center gap-2">
                <span className="badge text-bg-dark">Challenges</span>
                <span className="badge text-bg-dark">{`Lv ${user.level}`}</span>
                <span className="badge text-bg-dark">{`Rank: ${user.rank}`}</span>
                <span className="text-secondary small">{`Adventurer: ${user.name}`}</span>
              </div>
            </div>
          </div>
        </nav>

        {/* PAGE */}
        <div className="container-xxl py-4 hub">
          <style>{`
            .hub .card{border:1px solid var(--line);border-radius:16px;background:linear-gradient(180deg,rgba(17,26,46,.9),rgba(17,26,46,.82));box-shadow:0 10px 30px rgba(0,0,0,.25),inset 0 0 0 1px rgba(255,255,255,.03)}
            .hub .head{font-weight:600;letter-spacing:.2px}
            .hub .sub{color:var(--muted);font-size:.92rem}
            .hub .chip{border:1px solid var(--line);border-radius:10px;padding:.24rem .6rem;font-size:.82rem;color:var(--muted);background:rgba(255,255,255,.03)}
            .hub .pill{border:1px solid var(--line);border-radius:999px;padding:.16rem .55rem;font-size:.8rem;color:var(--text);background:rgba(255,255,255,.03)}
            .hub .btn-ghost{background:rgba(255,255,255,.03);border:1px solid var(--line)}
            .hub .bar{height:10px;border:1px solid var(--line);border-radius:999px;background:rgba(255,255,255,.06);overflow:hidden}
            .hub .bar>div{height:100%}
            .hub .q-card{border:1px solid var(--line);border-radius:12px;background:rgba(255,255,255,.03)}
            .hub .ghost{opacity:.65;filter:saturate(.9);pointer-events:none;position:relative}
            .hub .corner{position:absolute;top:10px;right:10px}

            /* Tinted headers */
            .cluster-head{border:1px solid var(--line);border-radius:10px;padding:.45rem .6rem}

            /* Animations */
            @keyframes fadeInUp{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
            .fade-in{animation:fadeInUp .22s ease-out both}
            @keyframes pulseGlow{0%{box-shadow:0 0 0 rgba(0,0,0,0)}60%{box-shadow:0 0 18px var(--pulse)}100%{box-shadow:0 0 0 rgba(0,0,0,0)}}
            .pulse-once{animation:pulseGlow 1.2s ease-out 1 both}

            /* Ambient header background */
            .ambient{
              position:relative; overflow:hidden;
              background:
                radial-gradient(1200px 400px at 20% -10%, rgba(255,255,255,.04), transparent 60%),
                repeating-linear-gradient(135deg, rgba(255,255,255,.05) 0 2px, transparent 2px 6px);
            }
            .ambient:hover{transform:rotate(.6deg); transition:transform .25s ease}

            /* Weakest marker */
            .weak-flag{font-size:.9rem; color:#ff9aa9}
          `}</style>

          {/* Header (ambient) */}
          <div className="card p-4 ambient fade-in">
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
              <div>
                <div className="head">Challenges Hub</div>
                <div className="sub">Choose your path.</div>
                <div className="sub mt-2">
                  <span className="text-secondary">Difficulties unlock automatically as sections level ↑</span>
                </div>
                <div className="sub mt-1">
                  Guildmaster: {weakestTwo[0]
                    ? <>Your <strong>Body</strong> gate waits on <strong>{weakestTwo[0].name}</strong>.</>
                    : <>Awaiting trials…</>}
                </div>
              </div>
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <span className="chip">Daily reset in {resetIn}</span>
                <span className="chip">Resets 12:00 AM</span>
                <span className="chip">Active: {activeAcross}</span>
                <span className="chip">Pinned: {pinnedAcross}</span>
              </div>
            </div>
          </div>

          {/* BODY (live preview) */}
          <div className="card p-4 mt-4 fade-in" style={{animationDelay:".03s"}}>
            <div className="cluster-head" style={{background: rgba(CLUSTER_COLORS.Body, .04)}}>
              <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                <div className="d-flex align-items-center gap-2">
                  <span style={{fontSize:18}}>🜂</span>
                  <div>
                    <div className="head">Body</div>
                    <div className="sub">Gate min: Lv {bodyGate} • Avg section XP: {bodyAvg}/100</div>
                  </div>
                </div>
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <span className="chip">Pinned: {pinnedByCluster.Body}</span>
                  <button className="btn btn-sm btn-outline-secondary btn-ghost" disabled title="Board routing pending">Open Body Board</button>
                </div>
              </div>
            </div>

            {/* Gate Progress */}
            <div className="mt-3">
              <div className="bar"><div style={{width:`${bodyAvg}%`, background: CLUSTER_COLORS.Body}}/></div>
              <div className="d-flex justify-content-between">
                <span className="sub">Gate progress</span>
                <span className="sub">{bodyAvg}/100</span>
              </div>
              <div className="sub mt-1">{bodyGateRequirement}</div>
            </div>

            {/* Two mini-quests for the two weakest sections */}
            <div className="row g-3 mt-3">
              {teasers.map((t, i) => (
                <div className="col-12" key={i}>
                  <div
                    className="q-card p-3 pulse-once"
                    style={{"--pulse": CLUSTER_COLORS.Body}}
                  >
                    <div className="d-flex justify-content-between align-items-start">
                      <div className="d-flex align-items-center gap-2">
                        <span
                          className="pill"
                          style={{
                            borderColor: rgba(CLUSTER_COLORS.Body, .5),
                            color: CLUSTER_COLORS.Body,
                            background: rgba(CLUSTER_COLORS.Body, .08)
                          }}
                        >
                          Body
                        </span>
                        <div className="head"><span className="weak-flag">⚠︎</span> Weakest: {t.section}</div>
                      </div>
                      <span className="pill">Lv {t.level}</span>
                    </div>

                    {/* XP bar for the section */}
                    <div className="mt-2">
                      <div className="bar"><div style={{width:`${t.xp}%`, background: CLUSTER_COLORS.Body}}/></div>
                      <div className="d-flex justify-content-between">
                        <span className="sub">Section XP</span>
                        <span className="sub">{t.xp}/100</span>
                      </div>
                    </div>

                    {/* Mini-quest detail line */}
                    <div className="d-flex align-items-center gap-2 mt-2">
                      <div className="fw-semibold">{t.title}</div>
                      <div className="sub">• {t.detail}</div>
                      <div className="ms-auto d-flex align-items-center gap-2">
                        <span className="pill">{t.difficulty}</span>
                        <span className="pill">+{t.reward} XP</span>
                        <button className="btn btn-sm btn-outline-secondary" disabled>Accept (on board)</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* GHOSTED CLUSTERS */}
          {["Mind","Spirit","Knowledge"].map((name, idx)=>{
            const color = CLUSTER_COLORS[name];
            const meta = ghostMeta[name];
            const clusterIcon = name==="Mind"?"🜁":name==="Spirit"?"🜃":"🜄";
            return (
              <div className="card p-4 mt-4 ghost fade-in" key={name} style={{animationDelay:`.${4+idx}s`}}>
                <span className="chip corner">Coming soon</span>
                <div className="cluster-head" style={{background: rgba(color, .04)}}>
                  <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                    <div className="d-flex align-items-center gap-2">
                      <span style={{fontSize:18}}>{clusterIcon}</span>
                      <div>
                        <div className="head">{name}</div>
                        <div className="sub">Gate min: Lv {meta.gate} • Avg section XP: {meta.avg}/100</div>
                      </div>
                    </div>
                    <button className="btn btn-sm btn-outline-secondary btn-ghost" disabled>Open {name} Board</button>
                  </div>
                </div>

                <div className="mt-3">
                  <div className="bar"><div style={{width:`${meta.avg}%`, background: color}}/></div>
                  <div className="d-flex justify-content-between">
                    <span className="sub">Gate progress</span>
                    <span className="sub">{meta.avg}/100</span>
                  </div>
                  <div className="sub mt-1">Next gate → raise {meta.weakest} to Lv 2</div>
                </div>

                <div className="q-card p-3 mt-3">
                  <div className="d-flex justify-content-between align-items-start">
                    <div className="d-flex align-items-center gap-2">
                      <span className="pill" style={{borderColor:rgba(color,.5),color:color,background:rgba(color,.08)}}>{name}</span>
                      <div className="head"><span className="weak-flag">⚠︎</span> Weakest now: {meta.weakest}</div>
                    </div>
                    <span className="pill">Lv 1</span>
                  </div>
                  <div className="mt-2">
                    <div className="bar"><div style={{width:`${Math.max(8, meta.avg - 4)}%`, background: color}}/></div>
                    <div className="d-flex justify-content-between">
                      <span className="sub">Section XP</span>
                      <span className="sub">{Math.max(8, meta.avg - 4)}/100</span>
                    </div>
                  </div>
                  <div className="d-flex align-items-center gap-2 mt-2">
                    <div className="fw-semibold">Sample Quest</div>
                    <div className="sub">• 10 min</div>
                    <div className="ms-auto d-flex align-items-center gap-2">
                      <span className="pill">Beginner</span>
                      <span className="pill">+10 XP</span>
                      <button className="btn btn-sm btn-outline-secondary" disabled>Accept (on board)</button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* PINNED (global) */}
          <div className="card p-4 mt-4 fade-in" style={{animationDelay:".08s"}}>
            <div className="d-flex justify-content-between align-items-center">
              <div className="head">Pinned</div>
              <div className="sub">{pinnedGlobal.length ? `${pinnedGlobal.length} items` : "Nothing pinned"}</div>
            </div>
            {pinnedGlobal.length ? (
              <div className="d-grid gap-2 mt-2">
                {pinnedGlobal.slice(0,3).map(p => (
                  <div className="q-card p-3 d-flex align-items-center justify-content-between" key={p.id}>
                    <div className="d-flex align-items-center gap-2">
                      <span className="pill" style={{
                        borderColor: rgba(CLUSTER_COLORS[p.cluster], .5),
                        color: CLUSTER_COLORS[p.cluster],
                        background: rgba(CLUSTER_COLORS[p.cluster], .08)
                      }}>{p.cluster}</span>
                      <div className="fw-semibold">{p.title}</div>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <span className="pill">{p.diff}</span>
                      <span className="pill">+{p.xp} XP</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="q-card p-3 mt-2">
                <div className="sub">No pins yet. Visit a cluster board and pin a quest to keep it on your radar.</div>
              </div>
            )}
          </div>

          {/* GATE READINESS (global) */}
          <div className="card p-4 mt-4 fade-in" style={{animationDelay:".1s"}}>
            <div className="d-flex justify-content-between align-items-center">
              <div className="head">Gate Readiness</div>
              <div className="sub">Progress toward next cluster level</div>
            </div>
            <div className="d-grid gap-2 mt-2">
              {readinessRows.map(r=>(
                <div className="q-card p-3 d-flex align-items-center justify-content-between" key={r.key}>
                  <div className="d-flex align-items-center gap-2">
                    <span className="pill" style={{
                      borderColor: rgba(CLUSTER_COLORS[r.key], .5),
                      color: CLUSTER_COLORS[r.key],
                      background: rgba(CLUSTER_COLORS[r.key], .08)
                    }}>{r.key}</span>
                    <span className="pill">Lv {r.level}</span>
                  </div>
                  <div style={{flex:1}} className="mx-3">
                    <div className="bar"><div style={{width:`${r.pct}%`, background: CLUSTER_COLORS[r.key]}}/></div>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <span className="sub" style={{minWidth:70,textAlign:"right"}}>{r.pct}/100</span>
                    <span className="chip">{r.state}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RECENTS (global) */}
          <div className="card p-4 mt-4 fade-in" style={{animationDelay:".12s"}}>
            <div className="d-flex justify-content-between align-items-center">
              <div className="head">Recents</div>
              <div className="sub">{recents.length ? `${recents.length} latest` : "No activity yet"}</div>
            </div>
            {recents.length ? (
              <div className="d-grid gap-2 mt-2">
                {recents.map(r=>(
                  <div className="q-card p-3 d-flex align-items-center justify-content-between" key={r.id}>
                    <div className="fw-semibold">{r.text}</div>
                    <div className="sub">{r.when}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="q-card p-3 mt-2">
                <div className="sub">Complete your first quest to begin your legend. Check a cluster board to get started.</div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
