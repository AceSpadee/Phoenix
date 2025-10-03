import React, { useMemo, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

// Solo Leveling — Body Cluster (Bootstrap)
// Hybrid v7 — Cyberpunk Neon (Magenta/Blue)
// - Tri‑panel + Center tabs + HUD + Roadblocks (same structure as v6)
// - Cyberpunk skin: magenta/blue palette, neon glows, glass cards, scanline toggle
// Drop into src/App.jsx. You can split the CSS later if desired.

const MAX_LEVEL = 9; // Beginner..World-Class
const TIERS = [
  "Beginner", "Novice", "Apprentice", "Skilled", "Advanced",
  "Athlete", "Semi‑Pro", "Professional", "World‑Class",
];

const SECTION_ICONS = {
  "Strength": "🛡️",
  "Endurance": "🏃",
  "Agility": "🌀",
  "Flexibility & Mobility": "🤸",
  "Balance & Stability": "⚖️",
  "Performance": "🎯",
  "Specialized Skills": "🧭",
  "Health & Vitality": "🌿",
  "Integrated Mastery / Capstone": "🏆",
};

const SKILL_SECTIONS = [
  { name: "Strength", subs: ["Upper Body", "Lower Body", "Grip", "Core", "Isometric", "Functional Strength"] },
  { name: "Endurance", subs: ["Cardio", "Hybrid Tests", "Breathing Under Stress"] },
  { name: "Agility", subs: ["Agility Under Fatigue", "Body Awareness & Proprioception", "Reactive"] },
  { name: "Flexibility & Mobility", subs: ["Joint Mobility", "Functional Mobility"] },
  { name: "Balance & Stability", subs: ["Balance Holds", "Dynamic Balance", "Body Awareness"] },
  { name: "Performance", subs: ["Sport Performance", "Jump & Landing", "Hybrid Integration"] },
  { name: "Specialized Skills", subs: ["Bodyweight Mastery", "Applied Real-World", "Heroic/Extreme Feats", "Adventure/Expeditions"] },
  { name: "Health & Vitality", subs: ["Nutrition", "Sleep & Recovery", "Body Composition", "Biomarkers", "Healing & Regeneration"] },
  { name: "Integrated Mastery / Capstone", subs: ["Hybrid Integration", "Holistic Integration", "Applied Real-World"] },
];

const KNOBS = {
  style: ["Auto", "Calisthenics", "Weights", "Hybrid"],
  time: ["Short", "Standard", "Long"],
  focus: ["Balanced", "Strength", "Endurance", "Mobility", "Balance", "Recovery"],
};

const EQUIPMENT = ["Pull‑up Bar","Rings/TRX","Resistance Bands","Dumbbells","Barbell","Kettlebell","Row/Ski/Bike"];

const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const rand = (a,b) => Math.floor(Math.random()*(b-a+1))+a;

function createInitialTree(){
  return SKILL_SECTIONS.map(s => ({
    name: s.name,
    level: 1,
    xpPct: 0,
    subs: s.subs.map(n => ({ name: n, level: 1, xp: 0 })),
  }));
}

function derive(sections){
  const nextSections = sections.map(sec => {
    const minLevel = sec.subs.reduce((m,x)=>Math.min(m,x.level), MAX_LEVEL);
    let xpCandidates = sec.subs.filter(x=>x.level===minLevel).map(x=>x.xp);
    if(xpCandidates.length===0){ xpCandidates = [100]; }
    const xpPct = Math.min(...xpCandidates);
    return { ...sec, level: minLevel, xpPct };
  });
  const clusterLevel = nextSections.reduce((m,s)=>Math.min(m,s.level), MAX_LEVEL);
  let clusterXPCandidates = nextSections.filter(s=>s.level===clusterLevel).map(s=>s.xpPct);
  if(clusterXPCandidates.length===0){ clusterXPCandidates = [100]; }
  const clusterXpPct = Math.min(...clusterXPCandidates);
  return { sections: nextSections, clusterLevel, clusterXpPct };
}

function roadblocks(tree){
  const clusterMin = tree.sections.reduce((m,s)=>Math.min(m,s.level), MAX_LEVEL);
  const blocks = [];
  tree.sections.forEach((sec, sIdx) => {
    const minL = sec.level;
    const atMin = sec.subs.filter(sub => sub.level === minL);
    const isClusterBlocker = sec.level === clusterMin;
    blocks.push({
      section: sec.name,
      isClusterBlocker,
      sectionLevel: sec.level,
      sectionXpPct: sec.xpPct,
      subs: atMin.map((sub, i) => ({...sub, sIdx, subIdx: i})),
    });
  });
  blocks.sort((a,b)=> (b.isClusterBlocker - a.isClusterBlocker) || (a.sectionLevel - b.sectionLevel) || (a.sectionXpPct - b.sectionXpPct));
  return { clusterMin, blocks };
}

export default function BodyTest15(){
  const [style, setStyle] = useState("Auto");
  const [time, setTime] = useState("Standard");
  const [focus, setFocus] = useState("Balanced");
  const [gear, setGear] = useState(()=>new Set());
  const [tree, setTree] = useState(()=>derive(createInitialTree()));
  const [toast, setToast] = useState(null);
  const [tab, setTab] = useState("Overview");
  const [showSettings, setShowSettings] = useState(true);
  const [showRoadblocks, setShowRoadblocks] = useState(true);
  const [rbShowAll, setRbShowAll] = useState(false);
  const [floatingHUD, setFloatingHUD] = useState(true);
  const [scanlines, setScanlines] = useState(false);

  const currentTierIndex = clamp(tree.clusterLevel-1, 0, TIERS.length-1);
  const currentTier = TIERS[currentTierIndex];
  const { clusterMin, blocks } = roadblocks(tree);

  const subStats = useMemo(()=>[
    ["Strength", Math.round(30 + tree.clusterLevel*6)],
    ["Endurance", Math.round(25 + tree.clusterLevel*5)],
    ["Mobility", Math.round(20 + tree.clusterLevel*4)],
    ["Balance", Math.round(15 + tree.clusterLevel*3)],
    ["Recovery", Math.round(22 + tree.clusterLevel*4)],
  ],[tree.clusterLevel]);

  function showToastMsg(msg){ setToast(msg); setTimeout(()=>setToast(null), 1600); }

  function gainSubXP(sIdx, subIdx, amount=rand(8,16)){
    setTree(prev => {
      const sections = prev.sections.map(s=>({ ...s, subs: s.subs.map(x=>({...x})) }));
      const sub = sections[sIdx].subs[subIdx];
      if(sub.level>=MAX_LEVEL) return prev;
      sub.xp = clamp(sub.xp + amount, 0, 100);
      if(sub.xp>=100){ sub.xp = 0; sub.level = clamp(sub.level+1, 1, MAX_LEVEL); showToastMsg(`⬆️ ${sections[sIdx].name} / ${sub.name} leveled to ${sub.level}`); }
      const next = derive(sections);
      if(next.clusterLevel>prev.clusterLevel){ showToastMsg(`🏆 Body cluster leveled to ${next.clusterLevel} (${TIERS[next.clusterLevel-1]})`); }
      return next;
    });
  }

  function toggleGear(label){ const next = new Set(gear); next.has(label)?next.delete(label):next.add(label); setGear(next); }

  function ringStyle(pct, color="var(--accentBlue)"){
    return { background: `conic-gradient(${color} ${pct*3.6}deg, rgba(53,26,77,.25) 0)`, width: 56, height: 56, borderRadius: "50%", border: "1px solid var(--line)" };
  }

  // --- UI Fragments ---
  const ClusterStrip = () => (
    <div className="card bg-black border-secondary shadow-sm mb-3 cp-card">
      <div className="card-body d-flex align-items-center gap-3">
        <div className="d-flex align-items-center gap-2">
          <div className="display-6 m-0 cp-number">Lvl {tree.clusterLevel}</div>
          <span className="badge text-bg-info cp-badge">{currentTier}</span>
        </div>
        <div className="flex-grow-1">
          <div className="progress cp-progress">
            <div className="progress-bar progress-bar-striped progress-bar-animated bg-success" style={{width: `${tree.clusterXpPct}%`}} />
          </div>
          <div className="d-flex justify-content-between small text-secondary mt-1">
            <span>To Lvl {Math.min(tree.clusterLevel+1, MAX_LEVEL)}</span>
            <span>{tree.clusterXpPct}%</span>
          </div>
        </div>
      </div>
    </div>
  );

  const DifficultyRibbon = () => (
    <div className="alert alert-secondary d-flex justify-content-between align-items-center cp-glass" role="alert">
      <div><strong>Difficulty</strong> (locked) — rises with cluster level</div>
      <div className="d-flex flex-wrap gap-1">
        {TIERS.map((t, idx) => (
          <button key={t} className={`btn btn-sm ${idx===currentTierIndex?"btn-success cp-btn":"btn-outline-dark cp-btn"}`} disabled>{t}</button>
        ))}
      </div>
    </div>
  );

  const HUDGrid = () => (
    <div className="card bg-black border-secondary shadow-sm cp-card">
      <div className="card-header border-secondary text-secondary small d-flex justify-content-between align-items-center">
        <span>HUD</span>
        <span className="badge text-bg-info cp-badge">{currentTier}</span>
      </div>
      <div className="card-body">
        <div className="row row-cols-3 g-3">
          {tree.sections.map((sec, idx) => (
            <div key={sec.name} className="col">
              <a href={`#sec-${idx}`} className="text-decoration-none text-light">
                <div className="d-flex flex-column align-items-center">
                  <div className="position-relative" aria-label={`${sec.name} ${sec.xpPct}%`}>
                    <div style={ringStyle(sec.xpPct)} />
                    <div className="position-absolute top-50 start-50 translate-middle bg-black rounded-circle d-grid border" style={{borderColor:"var(--line)", width:44, height:44, placeItems:"center"}}>
                      <span title={sec.name} style={{fontSize:18}}>{SECTION_ICONS[sec.name] || "🔸"}</span>
                    </div>
                  </div>
                  <small className="text-truncate mt-1" style={{maxWidth:84}} title={`${sec.name} • Lvl ${sec.level}`}>L{sec.level} {sec.name}</small>
                </div>
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const RoadblocksChips = () => {
    const items = blocks.slice(0, 6).flatMap(b => b.subs.slice(0,2).map(sub => ({
      key: `${b.section}-${sub.name}`,
      label: `${b.section}: ${sub.name}`,
      sIdx: sub.sIdx,
      subIdx: sub.subIdx,
    })));
    return (
      <div className="card bg-black border-secondary shadow-sm cp-glass">
        <div className="card-header border-secondary text-secondary small d-flex justify-content-between align-items-center">
          <span>Top Roadblocks</span>
          <span className="text-secondary">Cluster min: Lvl {clusterMin}</span>
        </div>
        <div className="card-body">
          {items.length===0 ? (
            <div className="text-secondary small">No blockers — ready to push.</div>
          ) : (
            <div className="d-flex flex-wrap gap-2">
              {items.map(b => (
                <span key={b.key} className="badge text-bg-dark border d-flex align-items-center gap-2 cp-chip" style={{borderColor:"var(--line)"}}>
                  <span>{b.label}</span>
                  <button className="btn btn-xs btn-success cp-btn" style={{padding:"0 .4rem", lineHeight:1.2}} onClick={()=>gainSubXP(b.sIdx, b.subIdx)}>Quest +</button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  const QuickObjectives = () => {
      const top = blocks.slice(0,3);
      return (
        <div className="card bg-black border-secondary shadow-sm cp-card">
          <div className="card-header border-secondary text-secondary small d-flex justify-content-between align-items-center">
            <span>Daily Objectives</span>
            <span className="text-secondary">Auto-picked from blockers</span>
          </div>
          <div className="card-body">
            {top.length === 0 ? (
              <div className="text-secondary small">All clear — no urgent objectives.</div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {top.map((b, idx) => {
                  const sub = b.subs?.[0];
                  const label = sub ? `${b.section}: ${sub.name}` : b.section;
                  return (
                    <div key={b.section} className="d-flex align-items-center justify-content-between border rounded p-2" style={{borderColor: 'var(--line)'}}>
                      <div className="d-flex align-items-center gap-2">
                        <span className="badge cp-badge\" style={{minWidth: 28, textAlign:'center'}}>{idx+1}</span>
                        <span className="text-truncate\" title={label}>{label}</span>
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <a className="btn btn-sm btn-outline-secondary cp-btn" href={sub ? `#sec-${sub.sIdx}` : '#skilltree'}>Details →</a>
                        {sub && (<button className="btn btn-sm btn-success cp-btn" onClick={() => gainSubXP(sub.sIdx, sub.subIdx)}>Quest +</button>)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      );
    };

    const WeeklyPlan = () => (
    <div className="card bg-black border-secondary shadow-sm cp-card">
      <div className="card-header border-secondary text-secondary small">Weekly Plan</div>
      <div className="card-body">
        <div className="row row-cols-7 g-2 small text-secondary">
          {"SMTWTFS".split("").map((d,i)=> (
            <div key={i} className="col"><div className="border rounded d-grid grid-cell" style={{borderColor:"var(--line)", placeItems:"center", aspectRatio:"1/1"}}>{d}</div></div>
          ))}
        </div>
      </div>
    </div>
  );

  const StatsCard = () => (
    <div className="card bg-black border-secondary shadow-sm cp-card">
      <div className="card-header border-secondary text-secondary small">Stats</div>
      <div className="card-body">
        <div className="d-flex flex-column gap-3">
          {subStats.map(([label, pct]) => (
            <div key={label}>
              <div className="d-flex justify-content-between small text-secondary"><span>{label}</span><span>{pct}%</span></div>
              <div className="progress cp-progress"><div className="progress-bar bg-secondary" style={{width: `${clamp(pct,0,100)}%`}} /></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const ProgramSettings = () => (
    <div className="card bg-black border-secondary shadow-sm cp-card">
      <div className="card-header border-secondary text-secondary small d-flex justify-content-between align-items-center">
        <span>Program Settings</span>
        <div className="d-flex gap-2">
          <button className="btn btn-sm btn-outline-secondary cp-btn" onClick={()=>setShowSettings(v=>!v)}>{showSettings?"Hide":"Show"}</button>
          <button className="btn btn-sm btn-outline-secondary cp-btn" onClick={()=>setScanlines(v=>!v)}>{scanlines?"Scanlines Off":"Scanlines On"}</button>
        </div>
      </div>
      {showSettings && (
        <div className="card-body">
          <div className="row g-4">
            <div className="col-12 col-md-12">
              <div className="border rounded p-3 h-100" style={{borderColor:"var(--line)"}}>
                <div className="small text-secondary mb-2">Style</div>
                <div className="d-flex flex-wrap gap-2">
                  {KNOBS.style.map((s) => (
                    <button key={s} onClick={()=>setStyle(s)} className={`btn btn-sm ${s===style?"btn-success cp-btn":"btn-outline-secondary cp-btn"}`}>{s}</button>
                  ))}
                </div>
              </div>
            </div>
            <div className="col-12 col-md-12">
              <div className="border rounded p-3 h-100" style={{borderColor:"var(--line)"}}>
                <div className="small text-secondary mb-2">Time</div>
                <div className="d-flex flex-wrap gap-2">
                  {KNOBS.time.map((s) => (
                    <button key={s} onClick={()=>setTime(s)} className={`btn btn-sm ${s===time?"btn-success cp-btn":"btn-outline-secondary cp-btn"}`}>{s}</button>
                  ))}
                </div>
              </div>
            </div>
            <div className="col-12 col-md-12">
              <div className="border rounded p-3 h-100" style={{borderColor:"var(--line)"}}>
                <div className="small text-secondary mb-2">Focus</div>
                <div className="d-flex flex-wrap gap-2">
                  {KNOBS.focus.map((s) => (
                    <button key={s} onClick={()=>setFocus(s)} className={`btn btn-sm ${s===focus?"btn-success cp-btn":"btn-outline-secondary cp-btn"}`}>{s}</button>
                  ))}
                </div>
              </div>
            </div>
            <div className="col-12">
              <div className="border rounded p-3" style={{borderColor:"var(--line)"}}>
                <div className="small text-secondary mb-2">Available Equipment</div>
                <div className="d-flex flex-wrap gap-2">
                  {EQUIPMENT.map((e)=>{
                    const active = gear.has(e);
                    return (
                      <button key={e} onClick={()=>toggleGear(e)} className={`btn btn-sm ${active?"btn-success cp-btn":"btn-outline-secondary cp-btn"}`}>{e}</button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const RecentsCard = () => (
    <div className="card bg-black border-secondary shadow-sm cp-card">
      <div className="card-header border-secondary text-secondary small">Recent Sessions</div>
      <div className="card-body">
        <div className="d-flex flex-column gap-2">
          {[1,2,3].map((i) => (
            <div key={i} className="border rounded p-2" style={{borderColor:"var(--line)"}}>
              <div className="d-flex justify-content-between small text-secondary">
                <span>Day {i} · Tier {i===1?"Beginner":i===2?"Novice":"Apprentice"}</span>
                <span>~{35 + i*3} min</span>
              </div>
              <div className="progress cp-progress mt-2"><div className="progress-bar bg-secondary" style={{width: `${40 + i*15}%`}} /></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const NotesCard = () => (
    <div className="card bg-black border-secondary shadow-sm cp-card">
      <div className="card-header border-secondary text-secondary small">Notes</div>
      <div className="card-body"><textarea className="form-control bg-black text-light border" style={{borderColor:"var(--line)"}} rows={5} placeholder="Add post‑session notes here…" /></div>
    </div>
  );

  const SessionLoadout = () => {
      const [seed, setSeed] = useState(0);
      const minutesByTime = time === 'Short' ? [6, 14, 8, 4] : time === 'Long' ? [10, 20, 14, 10] : [8, 16, 12, 8];
      const labels = ['Warm‑up', 'Primary', 'Secondary', style === 'Calisthenics' ? 'Skill Practice' : 'Finisher'];
      const top = blocks.slice(0,3);
      const chosenGear = Array.from(gear).slice(0,2);
      const primary = top[0]?.subs?.[0];
      const secondary = top[1]?.subs?.[0];
      const primaryLabel = primary ? `${top[0].section}: ${primary.name}` : (focus === 'Strength' ? 'Strength Block' : focus === 'Endurance' ? 'Endurance Block' : focus === 'Mobility' ? 'Mobility Flow' : 'Balanced Block');
      const secondaryLabel = secondary ? `${top[1].section}: ${secondary.name}` : (style === 'Weights' ? 'Accessory Strength' : 'Technique/Tempo');
      const gearLine = chosenGear.length ? ` • Gear: ${chosenGear.join(' + ')}` : '';
      const slots = [
        { title: labels[0], detail: 'Mobility + activation', minutes: minutesByTime[0], action: null },
        { title: labels[1], detail: primaryLabel + gearLine, minutes: minutesByTime[1], action: primary ? () => gainSubXP(primary.sIdx, primary.subIdx) : null },
        { title: labels[2], detail: secondaryLabel, minutes: minutesByTime[2], action: secondary ? () => gainSubXP(secondary.sIdx, secondary.subIdx) : null },
        { title: labels[3], detail: style === 'Calisthenics' ? 'Skill ladder / EMOM' : 'Metcon / Intervals', minutes: minutesByTime[3], action: null },
      ];
      const total = slots.reduce((a,b)=>a+b.minutes,0);
      return (
        <div className="card bg-black border-secondary shadow-sm cp-card">
          <div className="card-header border-secondary text-secondary small d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center gap-2">
              <span>Session Loadout (Draft)</span>
              <span className="badge cp-badge">{time} · {style} · Tier {tree.clusterLevel}</span>
            </div>
            <div className="d-flex align-items-center gap-2">
              <span className="text-secondary">~{total} min</span>
              <button className="btn btn-sm btn-outline-secondary cp-btn" onClick={() => setSeed(Date.now())}>Reroll</button>
              <button className="btn btn-sm btn-outline-secondary cp-btn" onClick={() => setTab('Workout')}>Open Workout</button>
            </div>
          </div>
          <div className="card-body">
            <div className="row g-3">
              {slots.map((slot, idx) => (
                <div key={idx} className="col-12 col-md-6">
                  <div className="p-3 rounded border border-2 cp-dash">
                    <div className="d-flex justify-content-between align-items-center">
                      <div className="small fw-semibold">{slot.title}</div>
                      <span className="badge cp-badge">{slot.minutes} min</span>
                    </div>
                    <div className="small text-secondary mt-1">{slot.detail}</div>
                    <div className="d-flex justify-content-between align-items-center mt-2">
                      <div className="d-flex flex-wrap gap-2 small">
                        <span className="badge text-bg-dark cp-badge">{focus}</span>
                        {style !== 'Auto' && <span className="badge text-bg-dark cp-badge">{style}</span>}
                        {chosenGear.map(g => (<span key={g} className="badge text-bg-dark cp-badge">{g}</span>))}
                      </div>
                      {slot.action && (<button className="btn btn-sm btn-success cp-btn" onClick={slot.action}>Quest +</button>)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    };

    const WorkoutGrid = () => (
    <div className="card bg-black border-secondary shadow-sm cp-card" id="workout">
      <div className="card-header border-secondary text-secondary small d-flex justify-content-between align-items-center">
        <span>Today’s Workout</span>
        <span className="text-secondary">(will use tier + style + equipment)</span>
      </div>
      <div className="card-body">
        <div className="row g-3">
          {["Warm‑up","Primary","Secondary","Support","Finisher","Cooldown"].map((title, idx) => (
            <div key={idx} className="col-12 col-md-6">
              <div className="p-3 rounded border border-2 border-secondary cp-dash">
                <div className="small fw-semibold">{title}</div>
                <div className="small text-secondary">Quest placeholders</div>
                <div className="progress cp-progress mt-2"><div className="progress-bar bg-info" style={{width:`${30+idx*8}%`}} /></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const SkillTreeGrid = () => (
    <div className="card bg-black border-secondary shadow-sm cp-card" id="skilltree">
      <div className="card-header border-secondary text-secondary small d-flex justify-content-between align-items-center">
        <span>Body Skill Tree</span>
        <span className="text-secondary">Section lvl = min(sub-lvls) • Cluster lvl = min(sections)</span>
      </div>
      <div className="card-body">
        <div className="row g-4">
          {tree.sections.map((sec, sIdx) => (
            <div key={sec.name} className="col-12 col-md-6 col-xxl-4">
              <div className="border rounded p-3 h-100 cp-dash" id={`sec-${sIdx}`}>
                <div className="d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center gap-2">
                    <span className="fs-5" title={sec.name}>{SECTION_ICONS[sec.name] || "🔸"}</span>
                    <div className="fw-semibold small">{sec.name}</div>
                  </div>
                  <span className="badge text-bg-warning cp-badge">Lvl {sec.level}</span>
                </div>
                <div className="progress cp-progress mt-2"><div className="progress-bar progress-bar-striped progress-bar-animated bg-warning" style={{width: `${sec.xpPct}%`}} /></div>
                <div className="d-flex justify-content-between small text-secondary"><span>Next Lvl Gate</span><span>{sec.xpPct}%</span></div>

                <div className="d-flex flex-column gap-2 mt-3">
                  {sec.subs.map((sub, i) => (
                    <div key={sub.name} className="border rounded p-2" style={{borderColor:"var(--line)"}}>
                      <div className="d-flex justify-content-between align-items-center">
                        <div className="d-flex align-items-center gap-2">
                          <span className="badge bg-secondary-subtle text-secondary-emphasis border" style={{borderColor:"var(--line)"}}>🎮</span>
                          <span className="text-truncate" title={sub.name}>{sub.name}</span>
                        </div>
                        <span className="badge text-bg-dark cp-badge">Lvl {sub.level}</span>
                      </div>
                      <div className="progress cp-progress mt-2"><div className="progress-bar progress-bar-striped progress-bar-animated bg-success" style={{width: `${sub.xp}%`}} /></div>
                      <div className="d-flex justify-content-between align-items-center mt-2">
                        <small className="text-secondary">{sub.xp}% to next</small>
                        <div className="btn-group btn-group-sm">
                          <button className="btn btn-outline-secondary cp-btn" onClick={()=>gainSubXP(sIdx, i, 8)}>+8 XP</button>
                          <button className="btn btn-outline-success cp-btn" onClick={()=>gainSubXP(sIdx, i, 14)}>+14 XP</button>
                          <button className="btn btn-success cp-btn" onClick={()=>gainSubXP(sIdx, i)}>Quest +</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="row g-2 mt-3 small text-secondary">
                  {["Bronze","Silver","Gold"].map((tier, idx) => {
                    const threshold = (idx+1)*3; const unlocked = sec.level >= threshold;
                    return (
                      <div key={tier} className="col-4">
                        <div className={`rounded border border-2 ${unlocked?"cp-badge":""}`} style={{borderColor:"var(--line)", height:40}}>
                          <div className="d-flex justify-content-center align-items-center h-100">{unlocked ? (idx===0?"🥉":idx===1?"🥈":"🥇") : "—"}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-dark text-light min-vh-100 cp-bg">
      {/* Inline cyberpunk theme */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700&family=JetBrains+Mono:wght@400;700&display=swap');
        :root{
          --bg:#0b0411;         /* deep violet-black */
          --bg2:#0c0017;        
          --card:#12061f;       /* card base */
          --line:#351a4d;       /* neon border base */
          --accentMag:#ff2dfc;  /* magenta */
          --accentBlue:#00c8ff; /* cyan-blue */
          --success:#00ffa3;    /* neon green */
          --warning:#ffd60a;    /* neon yellow */
          --danger:#ff3b81;     /* hot pink-red */
          --text:#f5ecff;       /* light */
          --muted:#b69de0;      /* muted lavender */
        }
        body, .bg-dark{ background: var(--bg); color: var(--text); }
        .cp-bg{
          background:
            radial-gradient(1200px 600px at 120% -10%, rgba(255,45,252,.12), transparent 60%),
            radial-gradient(1000px 700px at -10% 120%, rgba(0,200,255,.12), transparent 60%),
            linear-gradient(180deg, var(--bg), var(--bg2));
        }
        .navbar.bg-black{ background: rgba(10,4,17,0.9)!important; backdrop-filter: blur(10px); border-color: var(--line)!important; }
        .container-xxl{ max-width: 1440px; }

        /* Cards */
        .cp-card, .card.bg-black{ background: linear-gradient(180deg, rgba(18,6,31,.92), rgba(18,6,31,.75)); border-color: var(--line)!important; box-shadow: 0 0 0 1px rgba(53,26,77,.6), 0 0 28px rgba(255,45,252,.08), 0 0 28px rgba(0,200,255,.08); }
        .cp-glass{ background: linear-gradient(180deg, rgba(18,6,31,.55), rgba(18,6,31,.3)); border-color: var(--line)!important; backdrop-filter: blur(12px); }
        .cp-dash{ border-style: dashed!important; border-color: var(--line)!important; box-shadow: inset 0 0 24px rgba(0,200,255,.06); }

        /* Text & badges */
        .cp-number{ font-family: 'Orbitron', system-ui; letter-spacing:.6px; text-shadow: 0 0 14px rgba(255,45,252,.35), 0 0 16px rgba(0,200,255,.25); }
        .cp-badge{ box-shadow: 0 0 14px rgba(255,45,252,.35), 0 0 14px rgba(0,200,255,.35); background-image: linear-gradient(90deg, var(--accentMag), var(--accentBlue)); color:#18051f; }
        .card-header{ border-color: var(--line)!important; }
        .text-secondary{ color: var(--muted)!important; }

        /* Buttons */
        .btn{ font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace; }
        .cp-btn{ border-color: var(--line)!important; box-shadow: inset 0 0 0 1px rgba(255,45,252,.18), inset 0 0 0 2px rgba(0,200,255,.12); }
        .btn-outline-secondary.cp-btn, .btn-outline-dark.cp-btn{ color: var(--text); }
        .btn-outline-secondary.cp-btn:hover, .btn-outline-dark.cp-btn:hover{ background: linear-gradient(90deg, rgba(255,45,252,.15), rgba(0,200,255,.15)); }
        .btn-success.cp-btn, .btn-outline-success.cp-btn:hover{ background: linear-gradient(90deg, var(--accentMag), var(--accentBlue))!important; color: #140016!important; border-color: transparent!important; box-shadow: 0 0 22px rgba(255,45,252,.35), 0 0 22px rgba(0,200,255,.35); }

        /* Progress */
        .progress.cp-progress{ background: rgba(53,26,77,.55); border: 1px solid var(--line); height: 10px; box-shadow: inset 0 0 14px rgba(255,45,252,.12), inset 0 0 14px rgba(0,200,255,.12); }
        .progress-bar.bg-success{ background: linear-gradient(90deg, var(--accentBlue), #7deaff)!important; box-shadow: 0 0 18px rgba(0,200,255,.45); }
        .progress-bar.bg-warning{ background: linear-gradient(90deg, var(--accentMag), #ff87ff)!important; box-shadow: 0 0 18px rgba(255,45,252,.45); }
        .progress-bar.bg-info{ background: linear-gradient(90deg, var(--accentBlue), var(--accentMag))!important; box-shadow: 0 0 18px rgba(0,200,255,.45), 0 0 18px rgba(255,45,252,.45); }
        .progress-bar.bg-secondary{ background: linear-gradient(90deg, #7aa2ff, #d0d8ff)!important; box-shadow: 0 0 14px rgba(122,162,255,.35); }
        .progress-bar.bg-danger{ background: linear-gradient(90deg, var(--danger), #ff8fba)!important; box-shadow: 0 0 18px rgba(255,59,129,.45); }

        /* Tabs */
        .nav-tabs .nav-link{ border-color: var(--line)!important; color: var(--muted); background: rgba(18,6,31,.6); }
        .nav-tabs .nav-link.active{ color: var(--text); background: rgba(18,6,31,.9); box-shadow: inset 0 -2px 0 var(--accentBlue), inset 0 -4px 0 rgba(255,45,252,.6); }

        /* Inputs */
        textarea.form-control{ box-shadow: inset 0 0 0 1px var(--line); }
        textarea.form-control:focus{ border-color: var(--accentBlue); box-shadow: 0 0 0 .2rem rgba(0,200,255,.22); }

        /* HUD grid cell */
        .grid-cell{ background: linear-gradient(180deg, rgba(18,6,31,.6), rgba(18,6,31,.35)); box-shadow: inset 0 0 0 1px var(--line), 0 0 12px rgba(255,45,252,.08), 0 0 12px rgba(0,200,255,.08); }

        /* Scanlines overlay */
        .scanlines{ position: fixed; inset: 0; pointer-events: none; z-index: 50; background: repeating-linear-gradient(180deg, rgba(255,255,255,.035), rgba(255,255,255,.035) 1px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 4px); mix-blend-mode: overlay; opacity:.15; }

        /* Toast */
        .level-toast{ border-color: var(--accentBlue)!important; box-shadow: 0 0 24px rgba(0,200,255,.25), 0 0 24px rgba(255,45,252,.25); }
      `}</style>

      {/* Navbar */}
      <nav className="navbar navbar-dark bg-black border-bottom border-secondary sticky-top">
        <div className="container-xxl">
          <div className="d-flex align-items-center gap-2">
            <div className="d-grid place-items-center border rounded-3" style={{borderColor:"var(--line)", width:36,height:36,fontSize:12}}>SL</div>
            <span className="fs-5 fw-semibold">Solo Leveling</span>
          </div>
          <div className="d-none d-md-flex align-items-center gap-2">
            <button className="btn btn-sm btn-outline-secondary cp-btn" onClick={()=>setFloatingHUD(v=>!v)}>{floatingHUD?"Hide HUD":"Show HUD"}</button>
            <button className="btn btn-sm btn-outline-secondary cp-btn" onClick={()=>setScanlines(v=>!v)}>{scanlines?"Scanlines Off":"Scanlines On"}</button>
            <span className="small text-secondary">Hybrid v7 — Cyberpunk Neon</span>
          </div>
        </div>
      </nav>

      {/* Top summary */}
      <div className="container-xxl py-3">
        <ClusterStrip />
        <DifficultyRibbon />
      </div>

      {/* Main tri‑panel */}
      <div className="container-xxl pb-4">
        <div className="row g-4 align-items-start">
          {/* LEFT */}
          <div className="col-xl-3">
            <div className="position-sticky" style={{top: 88}}>
              <HUDGrid />
              <div className="mt-4"><RoadblocksChips /></div>
              <div className="mt-4"><WeeklyPlan /></div>
              <div className="mt-4"><StatsCard /></div>
            </div>
          </div>

          {/* CENTER */}
          <div className="col-xl-6">
            <ul className="nav nav-tabs">
              {["Overview","Skill Tree","Workout","History"].map(name => (
                <li className="nav-item" key={name}>
                  <button className={`nav-link ${tab===name?"active":""}`} onClick={()=>setTab(name)}>{name}</button>
                </li>
              ))}
            </ul>
            <div className="pt-3 d-flex flex-column gap-4">
              {tab==="Overview" && (
                <>
                  <QuickObjectives />
                  <SessionLoadout />
                </>
              )}
              {tab==="Skill Tree" && (<SkillTreeGrid />)}
              {tab==="Workout" && (<WorkoutGrid />)}
              {tab==="History" && (
                <div className="row g-4">
                  <div className="col-12"><RecentsCard /></div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT */}
          <div className="col-xl-3">
            <div className="position-sticky" style={{top: 88}}>
              <ProgramSettings />

              {showRoadblocks && (
                <div className="card bg-black border-secondary shadow-sm cp-glass mt-4">
                  <div className="card-header border-secondary text-secondary small d-flex justify-content-between align-items-center">
                    <div className="d-flex align-items-center gap-2">
                      <span>Roadblocks (Details)</span>
                      <span className="badge cp-badge">{Math.min(blocks.length, rbShowAll ? blocks.length : 3)} / {blocks.length}</span>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <span className="text-secondary">Cluster min: Lvl {clusterMin}</span>
                      {blocks.length > 3 && (
                        <button className="btn btn-sm btn-outline-secondary cp-btn" onClick={()=>setRbShowAll(v=>!v)}>
                          {rbShowAll ? 'Top 3' : 'Show All'}
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="card-body small" style={{maxHeight: '70vh', overflowY: 'auto'}}>
                    {(rbShowAll ? blocks : blocks.slice(0,3)).map((b) => (
                      <div key={b.section} className="mb-3">
                        <div className="d-flex align-items-center justify-content-between">
                          <div className="d-flex align-items-center gap-2">
                            <span className="fs-6">{SECTION_ICONS[b.section] || "🔸"}</span>
                            <strong>{b.section}</strong>
                            {b.isClusterBlocker && <span className="badge cp-badge">Cluster Blocker</span>}
                          </div>
                          <span className="badge text-bg-dark cp-badge">Lvl {b.sectionLevel}</span>
                        </div>
                        <div className="progress cp-progress mt-1 mb-2"><div className={`progress-bar ${b.isClusterBlocker?"bg-danger":"bg-warning"}`} style={{width:`${b.sectionXpPct}%`}} /></div>
                        <ul className="list-unstyled ms-1 mb-0">
                          {b.subs.map((sub) => (
                            <li key={sub.name} className="d-flex align-items-center justify-content-between border rounded p-1 mb-1" style={{borderColor:"var(--line)"}}>
                              <span className="text-truncate" title={`${sub.name}`}>{sub.name}</span>
                              <div className="d-flex align-items-center gap-2">
                                <span className="badge text-bg-secondary cp-badge">Lvl {sub.level}</span>
                                <div className="progress cp-progress" style={{width: 80}}><div className="progress-bar bg-success" style={{width: `${sub.xp}%`}} /></div>
                                <button className="btn btn-sm btn-success cp-btn" onClick={()=>gainSubXP(sub.sIdx, sub.subIdx)}>Quest +</button>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="d-flex justify-content-end mt-2">
                <button className="btn btn-sm btn-outline-secondary cp-btn" onClick={()=>setShowRoadblocks(v=>!v)}>{showRoadblocks?"Hide Details":"Show Details"}</button>
              </div>

              
            </div>
          </div>
        </div>
      </div>

      {/* Floating mini‑map HUD */}
      {floatingHUD && (
        <div style={{position:"fixed", right:16, bottom:16, zIndex:1050}}>
          <div className="bg-black border rounded-3 p-3 shadow cp-card" style={{width: 280, borderColor:"var(--line)"}}>
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="small text-secondary">Mini‑map</span>
              <span className="badge text-bg-info cp-badge">Tier {currentTier}</span>
            </div>
            <div className="row row-cols-3 g-2">
              {tree.sections.map((sec, idx) => (
                <div key={sec.name} className="col">
                  <a href={`#sec-${idx}`} className="text-decoration-none text-light">
                    <div className="d-flex flex-column align-items-center">
                      <div className="position-relative" aria-label={`${sec.name} ${sec.xpPct}%`}>
                        <div style={ringStyle(sec.xpPct)} />
                        <div className="position-absolute top-50 start-50 translate-middle bg-black rounded-circle d-grid border" style={{borderColor:"var(--line)", width:44, height:44, placeItems:"center"}}>
                          <span title={sec.name} style={{fontSize:18}}>{SECTION_ICONS[sec.name] || "🔸"}</span>
                        </div>
                      </div>
                      <small className="text-truncate mt-1" style={{maxWidth:84}} title={`${sec.name} • Lvl ${sec.level}`}>L{sec.level} {sec.name}</small>
                    </div>
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Scanlines overlay */}
      {scanlines && <div className="scanlines" />}

      {/* Toast */}
      {toast && (
        <div style={{position:"fixed", top:16, right:16, zIndex:1100}}>
          <div className="border rounded bg-black px-3 py-2 small shadow level-toast">
            <strong>Level Up!</strong> <span className="ms-1" style={{color:"var(--accentBlue)"}}>{toast}</span>
          </div>
        </div>
      )}
    </div>
  );
}
