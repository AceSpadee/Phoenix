import React, { useMemo, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

// Solo Leveling — Body Cluster (Bootstrap)
// RPG-style: locked tiers, hierarchical gating, XP progress bars, and simple toasts.
// Drop into src/App.jsx. `npm i bootstrap`

const MAX_LEVEL = 9; // Beginner..World-Class
const TIERS = [
  "Beginner", "Novice", "Apprentice", "Skilled", "Advanced",
  "Athlete", "Semi‑Pro", "Professional", "World‑Class",
];

// 9 Body sections with representative subsections (from your diagram)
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

// Program knobs — still here for future generation logic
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
    level: 1,        // derived later
    xpPct: 0,        // progress toward next section level (min of sub xp at min-level)
    subs: s.subs.map(n => ({ name: n, level: 1, xp: 0 })), // xp 0..100 for demo
  }));
}

function derive(sections){
  // Section level = min(sub.level)
  // Section xpPct   = min(xp of subs that are at the section's min level)
  const nextSections = sections.map(sec => {
    const minLevel = sec.subs.reduce((m,x)=>Math.min(m,x.level), MAX_LEVEL);
    let xpCandidates = sec.subs.filter(x=>x.level===minLevel).map(x=>x.xp);
    if(xpCandidates.length===0){ xpCandidates = [100]; }
    const xpPct = Math.min(...xpCandidates);
    return { ...sec, level: minLevel, xpPct };
  });
  // Cluster level/xp: min over sections
  const clusterLevel = nextSections.reduce((m,s)=>Math.min(m,s.level), MAX_LEVEL);
  let clusterXPCandidates = nextSections.filter(s=>s.level===clusterLevel).map(s=>s.xpPct);
  if(clusterXPCandidates.length===0){ clusterXPCandidates = [100]; }
  const clusterXpPct = Math.min(...clusterXPCandidates);
  return { sections: nextSections, clusterLevel, clusterXpPct };
}

export default function BodyTest3(){
  const [style, setStyle] = useState("Auto");
  const [time, setTime] = useState("Standard");
  const [focus, setFocus] = useState("Balanced");
  const [gear, setGear] = useState(()=>new Set());
  const [tree, setTree] = useState(()=>derive(createInitialTree()));
  const [toast, setToast] = useState(null);

  const currentTierIndex = clamp(tree.clusterLevel-1, 0, TIERS.length-1);
  const currentTier = TIERS[currentTierIndex];

  function showToast(msg){
    setToast(msg);
    setTimeout(()=>setToast(null), 1600);
  }

  function gainSubXP(sIdx, subIdx, amount=rand(8,16)){
    setTree(prev => {
      const sections = prev.sections.map(s=>({ ...s, subs: s.subs.map(x=>({...x})) }));
      const sub = sections[sIdx].subs[subIdx];
      if(sub.level>=MAX_LEVEL) return prev; // cap
      sub.xp = clamp(sub.xp + amount, 0, 100);
      if(sub.xp>=100){
        sub.xp = 0;
        sub.level = clamp(sub.level+1, 1, MAX_LEVEL);
        showToast(`⬆️ ${sections[sIdx].name} / ${sub.name} leveled to ${sub.level}`);
      }
      const next = derive(sections);
      if(next.clusterLevel>prev.clusterLevel){
        showToast(`🏆 Body cluster leveled to ${next.clusterLevel} (${TIERS[next.clusterLevel-1]})`);
      }
      return next;
    });
  }

  function toggleGear(label){
    const next = new Set(gear); next.has(label)?next.delete(label):next.add(label); setGear(next);
  }

  // Demo sub-stat bars (unrelated to gating; just to make the UI feel alive)
  const subStats = useMemo(()=>[
    ["Strength", Math.round(30 + tree.clusterLevel*6)],
    ["Endurance", Math.round(25 + tree.clusterLevel*5)],
    ["Mobility", Math.round(20 + tree.clusterLevel*4)],
    ["Balance", Math.round(15 + tree.clusterLevel*3)],
    ["Recovery", Math.round(22 + tree.clusterLevel*4)],
  ],[tree.clusterLevel]);

  return (
    <div className="bg-dark text-light min-vh-100">
      {/* HUD / Navbar */}
      <nav className="navbar navbar-dark bg-black border-bottom border-secondary sticky-top">
        <div className="container-fluid">
          <div className="d-flex align-items-center gap-2">
            <div className="d-grid place-items-center border border-secondary rounded-3" style={{width:32,height:32,fontSize:12}}>SL</div>
            <span className="fw-semibold">Solo Leveling</span>
          </div>
          <ul className="nav nav-pills small">
            {[ ["Body", true], ["Mind", false], ["Spirit", false], ["Knowledge", false] ].map(([label, active]) => (
              <li key={label} className="nav-item">
                <span className={`nav-link ${active?"active":"text-secondary"}`}>{label}</span>
              </li>
            ))}
          </ul>
          <span className="small text-secondary">v0 • RPG UI</span>
        </div>
      </nav>

      <div className="container py-4">
        <div className="row g-3">
          {/* Left Rail — Cluster Level & Tier */}
          <div className="col-12 col-md-3">
            <div className="card bg-black border-secondary mb-3">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div className="small text-secondary fw-semibold">Body (Cluster)</div>
                  <span className="badge text-bg-info">Tier: {currentTier}</span>
                </div>
                <div className="mt-1 d-flex align-items-baseline gap-2">
                  <div className="h3 m-0">Lvl {tree.clusterLevel}</div>
                  <div className="small text-secondary">(min of sections)</div>
                </div>
                <div className="progress mt-2" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={tree.clusterXpPct}>
                  <div className="progress-bar progress-bar-striped progress-bar-animated bg-success" style={{width: `${tree.clusterXpPct}%`}} />
                </div>
                <div className="d-flex justify-content-between small text-secondary mt-1">
                  <span>Progress to Lvl {tree.clusterLevel+1 <= MAX_LEVEL ? tree.clusterLevel+1 : MAX_LEVEL}</span>
                  <span>{tree.clusterXpPct}%</span>
                </div>
              </div>
            </div>

            <div className="card bg-black border-secondary mb-3">
              <div className="card-body">
                <div className="small text-secondary fw-semibold">Stats (flavor)</div>
                <div className="mt-2 d-flex flex-column gap-2">
                  {subStats.map(([label, pct]) => (
                    <div key={label}>
                      <div className="d-flex justify-content-between small text-secondary"><span>{label}</span><span>{pct}%</span></div>
                      <div className="progress" aria-label={`${label} progress`}>
                        <div className="progress-bar bg-secondary" style={{width: `${clamp(pct,0,100)}%`}} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="card bg-black border-secondary">
              <div className="card-body">
                <div className="small text-secondary fw-semibold">Weekly Plan</div>
                <div className="row row-cols-7 g-1 mt-2 small text-secondary">
                  {"SMTWTFS".split("").map((d,i)=> (
                    <div key={i} className="col">
                      <div className="border border-secondary rounded d-grid" style={{placeItems:"center", aspectRatio:"1/1"}}>{d}</div>
                    </div>
                  ))}
                </div>
                <div className="small text-secondary mt-2">Grey = rest · Highlight = session planned</div>
              </div>
            </div>
          </div>

          {/* Middle — Difficulty (locked), Settings, Skill Tree */}
          <div className="col-12 col-md-6">
            {/* Difficulty Tier (LOCKED) */}
            <div className="card bg-black border-secondary mb-3">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <h6 className="m-0 text-secondary">Difficulty</h6>
                  <div className="small text-secondary">Locked (rises with cluster)</div>
                </div>
                <div className="mt-2 d-flex flex-wrap gap-2">
                  {TIERS.map((t, idx) => (
                    <button key={t} className={`btn btn-sm ${idx===currentTierIndex?"btn-success":"btn-outline-secondary"}`} disabled>{t}</button>
                  ))}
                </div>
              </div>
            </div>

            {/* Program Settings */}
            <div className="card bg-black border-secondary mb-3">
              <div className="card-body">
                <h6 className="text-secondary">Program Settings</h6>
                <div className="row g-3 mt-1">
                  <div className="col-12 col-sm-4">
                    <div className="border border-secondary rounded p-2 h-100">
                      <div className="small text-secondary mb-2">Style</div>
                      <div className="d-flex flex-wrap gap-2">
                        {KNOBS.style.map((s) => (
                          <button key={s} onClick={()=>setStyle(s)} className={`btn btn-sm ${s===style?"btn-success":"btn-outline-secondary"}`}>{s}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="col-12 col-sm-4">
                    <div className="border border-secondary rounded p-2 h-100">
                      <div className="small text-secondary mb-2">Time</div>
                      <div className="d-flex flex-wrap gap-2">
                        {KNOBS.time.map((s) => (
                          <button key={s} onClick={()=>setTime(s)} className={`btn btn-sm ${s===time?"btn-success":"btn-outline-secondary"}`}>{s}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="col-12 col-sm-4">
                    <div className="border border-secondary rounded p-2 h-100">
                      <div className="small text-secondary mb-2">Focus</div>
                      <div className="d-flex flex-wrap gap-2">
                        {KNOBS.focus.map((s) => (
                          <button key={s} onClick={()=>setFocus(s)} className={`btn btn-sm ${s===focus?"btn-success":"btn-outline-secondary"}`}>{s}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border border-secondary rounded p-2 mt-3">
                  <div className="small text-secondary mb-2">Available Equipment</div>
                  <div className="d-flex flex-wrap gap-2">
                    {EQUIPMENT.map((e)=>{
                      const active = gear.has(e);
                      return (
                        <button key={e} onClick={()=>toggleGear(e)} className={`btn btn-sm ${active?"btn-success":"btn-outline-secondary"}`}>{e}</button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Skill Tree with Section/Subsection progress */}
            <div className="card bg-black border-secondary mb-3">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <h6 className="m-0 text-secondary">Body Skill Tree</h6>
                  <div className="small text-secondary">Section lvl = min(sub-lvls) • Cluster lvl = min(sections)</div>
                </div>
                <div className="row g-3 mt-1">
                  {tree.sections.map((sec, sIdx) => (
                    <div key={sec.name} className="col-12 col-sm-6 col-lg-4">
                      <div className="border border-secondary rounded p-2 h-100">
                        <div className="d-flex justify-content-between align-items-center">
                          <div className="fw-semibold small">{sec.name}</div>
                          <span className="badge text-bg-warning">Section Lvl {sec.level}</span>
                        </div>
                        {/* Section progress to next level */}
                        <div className="progress mt-2" title="Progress of lowest subsections">
                          <div className="progress-bar progress-bar-striped progress-bar-animated bg-warning" style={{width: `${sec.xpPct}%`}} />
                        </div>
                        <div className="d-flex justify-content-between small text-secondary">
                          <span>Next Lvl Gate</span><span>{sec.xpPct}%</span>
                        </div>

                        <div className="d-flex flex-column gap-2 mt-2">
                          {sec.subs.map((sub, i) => (
                            <div key={sub.name} className="border border-secondary rounded p-2">
                              <div className="d-flex justify-content-between align-items-center">
                                <span className="badge bg-secondary-subtle text-secondary-emphasis border border-secondary text-truncate">{sub.name}</span>
                                <span className="badge text-bg-dark">Lvl {sub.level}</span>
                              </div>
                              <div className="progress mt-2" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={sub.xp}>
                                <div className="progress-bar progress-bar-striped progress-bar-animated bg-success" style={{width: `${sub.xp}%`}} />
                              </div>
                              <div className="d-flex justify-content-between align-items-center mt-2">
                                <small className="text-secondary">{sub.xp}% to next</small>
                                <div className="btn-group btn-group-sm">
                                  <button className="btn btn-outline-secondary" onClick={()=>gainSubXP(sIdx, i, 8)}>+8 XP</button>
                                  <button className="btn btn-outline-success" onClick={()=>gainSubXP(sIdx, i, 14)}>+14 XP</button>
                                  <button className="btn btn-success" onClick={()=>gainSubXP(sIdx, i)}>Quest +</button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Milestones (Bronze/Silver/Gold) */}
                        <div className="row g-2 mt-2 small text-secondary">
                          {["Bronze","Silver","Gold"].map((tier, idx) => {
                            const threshold = (idx+1)*3; // 3,6,9
                            const unlocked = sec.level >= threshold;
                            return (
                              <div key={tier} className="col-4">
                                <div className={`rounded border border-2 ${unlocked?"border-success":"border-secondary"}`} style={{borderStyle:"dashed", height:34}}>
                                  <div className="d-flex justify-content-center align-items-center h-100">
                                    {unlocked ? (idx===0?"🥉":idx===1?"🥈":"🥇") : "—"}
                                  </div>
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

            {/* Today’s Workout — still placeholder */}
            <div className="card bg-black border-secondary mb-3">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <h6 className="m-0 text-secondary">Today’s Workout</h6>
                  <div className="small text-secondary">will use tier + style + equipment</div>
                </div>
                <div className="row g-2 mt-2">
                  {["Warm‑up","Primary","Secondary","Support","Finisher","Cooldown"].map((title, idx) => (
                    <div key={idx} className="col-12 col-sm-6">
                      <div className="p-2 rounded border border-2 border-secondary" style={{borderStyle:"dashed"}}>
                        <div className="small fw-semibold">{title}</div>
                        <div className="small text-secondary">Quest placeholders</div>
                        <div className="progress mt-2">
                          <div className="progress-bar bg-info" style={{width:`${30+idx*8}%`}} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Rail */}
          <div className="col-12 col-md-3">
            <div className="card bg-black border-secondary mb-3">
              <div className="card-body">
                <div className="small text-secondary fw-semibold">Next Best Action</div>
                <div className="mt-2 p-2 border border-secondary rounded small text-secondary">
                  Focus the **lowest** subsections first. Current tier: <span className="text-light">{currentTier}</span>.
                  {tree.clusterLevel<MAX_LEVEL ? (
                    <div className="mt-2">To unlock <span className="text-light">{TIERS[currentTierIndex+1]}</span>, bring every section to level <span className="text-light">{currentTierIndex+2}</span>.</div>
                  ) : (
                    <div className="mt-2">Maxed. Time for capstone challenges.</div>
                  )}
                  <div className="mt-2 rounded border border-secondary d-grid" style={{height:96, placeItems:"center"}}>Guidance card placeholder</div>
                </div>
              </div>
            </div>

            <div className="card bg-black border-secondary mb-3">
              <div className="card-body">
                <div className="small text-secondary fw-semibold">Recent Sessions</div>
                <div className="d-flex flex-column gap-2 mt-2">
                  {[1,2,3].map((i) => (
                    <div key={i} className="border border-secondary rounded p-2">
                      <div className="d-flex justify-content-between small text-secondary">
                        <span>Day {i} · Tier {i===1?"Beginner":i===2?"Novice":"Apprentice"}</span>
                        <span>~{35 + i*3} min</span>
                      </div>
                      <div className="progress mt-2">
                        <div className="progress-bar bg-secondary" style={{width: `${40 + i*15}%`}} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="card bg-black border-secondary">
              <div className="card-body">
                <div className="small text-secondary fw-semibold">Notes</div>
                <textarea className="form-control bg-black text-light border-secondary mt-2" rows={5} placeholder="Add post‑session notes here… (wireframe)" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Toast / Level-up */}
      {toast && (
        <div style={{position:"fixed", bottom:16, right:16, zIndex:1050}}>
          <div className="border border-success rounded bg-black px-3 py-2 small shadow">
            <strong>Level Up!</strong> <span className="text-success ms-1">{toast}</span>
          </div>
        </div>
      )}
    </div>
  );
}
