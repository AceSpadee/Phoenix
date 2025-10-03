import React, { useMemo, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

// Solo Leveling — Body Cluster (Bootstrap)
// Desktop-first, spacious layout + RPG progress bars + locked tiers + gating.
// Drop into src/App.jsx. `npm i bootstrap`

const MAX_LEVEL = 9; // Beginner..World-Class
const TIERS = [
  "Beginner", "Novice", "Apprentice", "Skilled", "Advanced",
  "Athlete", "Semi‑Pro", "Professional", "World‑Class",
];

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
    level: 1,        // derived later
    xpPct: 0,        // progress toward next section level (min of sub xp at min-level)
    subs: s.subs.map(n => ({ name: n, level: 1, xp: 0 })), // xp 0..100 for demo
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

export default function BodyTest4(){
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
      if(sub.level>=MAX_LEVEL) return prev;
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

  const subStats = useMemo(()=>[
    ["Strength", Math.round(30 + tree.clusterLevel*6)],
    ["Endurance", Math.round(25 + tree.clusterLevel*5)],
    ["Mobility", Math.round(20 + tree.clusterLevel*4)],
    ["Balance", Math.round(15 + tree.clusterLevel*3)],
    ["Recovery", Math.round(22 + tree.clusterLevel*4)],
  ],[tree.clusterLevel]);

  return (
    <div className="bg-dark text-light min-vh-100">
      {/* Navbar */}
      <nav className="navbar navbar-dark bg-black border-bottom border-secondary sticky-top">
        <div className="container-xxl">
          <div className="d-flex align-items-center gap-2">
            <div className="d-grid place-items-center border border-secondary rounded-3" style={{width:36,height:36,fontSize:12}}>SL</div>
            <span className="fs-5 fw-semibold">Solo Leveling</span>
          </div>
          <ul className="nav nav-pills small">
            {[ ["Body", true], ["Mind", false], ["Spirit", false], ["Knowledge", false] ].map(([label, active]) => (
              <li key={label} className="nav-item">
                <span className={`nav-link ${active?"active":"text-secondary"}`}>{label}</span>
              </li>
            ))}
          </ul>
          <span className="small text-secondary">Desktop layout • RPG UI</span>
        </div>
      </nav>

      <div className="container-xxl py-4">
        {/* ROW 1: Left rail (sticky) + Main planner + Right rail (sticky) */}
        <div className="row g-4 align-items-start">
          {/* Left Rail */}
          <div className="col-lg-3">
            <div className="position-sticky" style={{top: 88}}>
              <div className="card bg-black border-secondary shadow-sm mb-4">
                <div className="card-header border-secondary text-secondary small">Body (Cluster)</div>
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="h4 m-0">Lvl {tree.clusterLevel}</div>
                    <span className="badge text-bg-info">{currentTier}</span>
                  </div>
                  <div className="progress mt-3" role="progressbar" aria-valuenow={tree.clusterXpPct}>
                    <div className="progress-bar progress-bar-striped progress-bar-animated bg-success" style={{width: `${tree.clusterXpPct}%`}} />
                  </div>
                  <div className="d-flex justify-content-between small text-secondary mt-2">
                    <span>To Lvl {Math.min(tree.clusterLevel+1, MAX_LEVEL)}</span>
                    <span>{tree.clusterXpPct}%</span>
                  </div>
                </div>
              </div>

              <div className="card bg-black border-secondary shadow-sm mb-4">
                <div className="card-header border-secondary text-secondary small">Stats (flavor)</div>
                <div className="card-body">
                  <div className="d-flex flex-column gap-3">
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

              <div className="card bg-black border-secondary shadow-sm">
                <div className="card-header border-secondary text-secondary small">Weekly Plan</div>
                <div className="card-body">
                  <div className="row row-cols-7 g-2 small text-secondary">
                    {"SMTWTFS".split("").map((d,i)=> (
                      <div key={i} className="col">
                        <div className="border border-secondary rounded d-grid" style={{placeItems:"center", aspectRatio:"1/1"}}>{d}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Planner (center) */}
          <div className="col-lg-6">
            {/* Difficulty (locked) */}
            <div className="card bg-black border-secondary shadow-sm mb-4">
              <div className="card-header border-secondary text-secondary small d-flex justify-content-between align-items-center">
                <span>Difficulty (locked)</span>
                <span className="text-secondary">Rises with cluster level</span>
              </div>
              <div className="card-body">
                <div className="d-flex flex-wrap gap-2">
                  {TIERS.map((t, idx) => (
                    <button key={t} className={`btn btn-sm ${idx===currentTierIndex?"btn-success":"btn-outline-secondary"}`} disabled>{t}</button>
                  ))}
                </div>
              </div>
            </div>

            {/* Program Settings */}
            <div className="card bg-black border-secondary shadow-sm mb-4">
              <div className="card-header border-secondary text-secondary small">Program Settings</div>
              <div className="card-body">
                <div className="row g-4">
                  <div className="col-12 col-md-4">
                    <div className="border border-secondary rounded p-3 h-100">
                      <div className="small text-secondary mb-2">Style</div>
                      <div className="d-flex flex-wrap gap-2">
                        {KNOBS.style.map((s) => (
                          <button key={s} onClick={()=>setStyle(s)} className={`btn btn-sm ${s===style?"btn-success":"btn-outline-secondary"}`}>{s}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="col-12 col-md-4">
                    <div className="border border-secondary rounded p-3 h-100">
                      <div className="small text-secondary mb-2">Time</div>
                      <div className="d-flex flex-wrap gap-2">
                        {KNOBS.time.map((s) => (
                          <button key={s} onClick={()=>setTime(s)} className={`btn btn-sm ${s===time?"btn-success":"btn-outline-secondary"}`}>{s}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="col-12 col-md-4">
                    <div className="border border-secondary rounded p-3 h-100">
                      <div className="small text-secondary mb-2">Focus</div>
                      <div className="d-flex flex-wrap gap-2">
                        {KNOBS.focus.map((s) => (
                          <button key={s} onClick={()=>setFocus(s)} className={`btn btn-sm ${s===focus?"btn-success":"btn-outline-secondary"}`}>{s}</button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="col-12">
                    <div className="border border-secondary rounded p-3">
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
              </div>
            </div>

            {/* Today's Workout */}
            <div className="card bg-black border-secondary shadow-sm mb-4">
              <div className="card-header border-secondary text-secondary small d-flex justify-content-between align-items-center">
                <span>Today’s Workout</span>
                <span className="text-secondary">(will use tier + style + equipment)</span>
              </div>
              <div className="card-body">
                <div className="row g-3">
                  {["Warm‑up","Primary","Secondary","Support","Finisher","Cooldown"].map((title, idx) => (
                    <div key={idx} className="col-12 col-md-6">
                      <div className="p-3 rounded border border-2 border-secondary" style={{borderStyle:"dashed"}}>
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
          <div className="col-lg-3">
            <div className="position-sticky" style={{top: 88}}>
              <div className="card bg-black border-secondary shadow-sm mb-4">
                <div className="card-header border-secondary text-secondary small">Next Best Action</div>
                <div className="card-body small text-secondary">
                  Focus the <strong>lowest</strong> subsections first. Tier: <span className="text-light">{currentTier}</span>.
                  {tree.clusterLevel<MAX_LEVEL ? (
                    <div className="mt-2">To unlock <span className="text-light">{TIERS[currentTierIndex+1]}</span>, bring every section to level <span className="text-light">{currentTierIndex+2}</span>.</div>
                  ) : (
                    <div className="mt-2">Maxed. Time for capstone challenges.</div>
                  )}
                  <div className="mt-3 rounded border border-secondary d-grid" style={{height:120, placeItems:"center"}}>Guidance card</div>
                </div>
              </div>

              <div className="card bg-black border-secondary shadow-sm mb-4">
                <div className="card-header border-secondary text-secondary small">Recent Sessions</div>
                <div className="card-body">
                  <div className="d-flex flex-column gap-2">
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

              <div className="card bg-black border-secondary shadow-sm">
                <div className="card-header border-secondary text-secondary small">Notes</div>
                <div className="card-body">
                  <textarea className="form-control bg-black text-light border-secondary" rows={5} placeholder="Add post‑session notes here…" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ROW 2: Full-width Skill Tree (spacious) */}
        <div className="row g-4 mt-1">
          <div className="col-12">
            <div className="card bg-black border-secondary shadow-sm">
              <div className="card-header border-secondary text-secondary small d-flex justify-content-between align-items-center">
                <span>Body Skill Tree</span>
                <span className="text-secondary">Section lvl = min(sub-lvls) • Cluster lvl = min(sections)</span>
              </div>
              <div className="card-body">
                <div className="row g-4">
                  {tree.sections.map((sec, sIdx) => (
                    <div key={sec.name} className="col-12 col-md-6 col-xl-4">
                      <div className="border border-secondary rounded p-3 h-100">
                        <div className="d-flex justify-content-between align-items-center">
                          <div className="fw-semibold small">{sec.name}</div>
                          <span className="badge text-bg-warning">Section Lvl {sec.level}</span>
                        </div>
                        <div className="progress mt-2" title="Progress of lowest subsections">
                          <div className="progress-bar progress-bar-striped progress-bar-animated bg-warning" style={{width: `${sec.xpPct}%`}} />
                        </div>
                        <div className="d-flex justify-content-between small text-secondary">
                          <span>Next Lvl Gate</span><span>{sec.xpPct}%</span>
                        </div>

                        <div className="d-flex flex-column gap-2 mt-3">
                          {sec.subs.map((sub, i) => (
                            <div key={sub.name} className="border border-secondary rounded p-2">
                              <div className="d-flex justify-content-between align-items-center">
                                <span className="badge bg-secondary-subtle text-secondary-emphasis border border-secondary text-truncate">{sub.name}</span>
                                <span className="badge text-bg-dark">Lvl {sub.level}</span>
                              </div>
                              <div className="progress mt-2" role="progressbar" aria-valuenow={sub.xp}>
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

                        <div className="row g-2 mt-3 small text-secondary">
                          {["Bronze","Silver","Gold"].map((tier, idx) => {
                            const threshold = (idx+1)*3; // 3,6,9
                            const unlocked = sec.level >= threshold;
                            return (
                              <div key={tier} className="col-4">
                                <div className={`rounded border border-2 ${unlocked?"border-success":"border-secondary"}`} style={{borderStyle:"dashed", height:40}}>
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
          </div>
        </div>
      </div>

      {/* Toast */}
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
