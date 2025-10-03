import React, { useMemo, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

// Solo Leveling — Body Cluster (Bootstrap) with LOCKED difficulty + hierarchical gating
// Drop into src/App.jsx. Install Bootstrap: `npm i bootstrap`
// This demo simulates leveling rules:
// - Each Section's level = min(levels of its subsections)
// - Cluster (Body) level = min(levels of all sections)
// - Difficulty Tier is derived from Cluster level (read‑only)
// Use the [+] buttons on subsections to simulate progress.

const TIERS = [
  "Beginner",      // 1
  "Novice",        // 2
  "Apprentice",    // 3
  "Skilled",       // 4
  "Advanced",      // 5
  "Athlete",       // 6
  "Semi‑Pro",      // 7
  "Professional",  // 8
  "World‑Class",   // 9
];

const KNOBS = {
  style: ["Auto", "Calisthenics", "Weights", "Hybrid"],
  time: ["Short", "Standard", "Long"],
  focus: ["Balanced", "Strength", "Endurance", "Mobility", "Balance", "Recovery"],
};

const EQUIPMENT = [
  "Pull‑up Bar",
  "Rings/TRX",
  "Resistance Bands",
  "Dumbbells",
  "Barbell",
  "Kettlebell",
  "Row/Ski/Bike",
];

// 9 Body sections (from your diagram), each with representative subsections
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

// ---- Helpers ----
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

function createInitialTree() {
  return SKILL_SECTIONS.map((s) => ({
    name: s.name,
    level: 1, // derived later; init 1
    subs: s.subs.map((n) => ({ name: n, level: 1 })),
  }));
}

function deriveLevels(sections) {
  // Section level = min of subsections
  const nextSections = sections.map((sec) => ({
    ...sec,
    level: sec.subs.reduce((m, x) => Math.min(m, x.level), 9) || 1,
  }));
  // Cluster (Body) = min of all section levels
  const clusterLevel = nextSections.reduce((m, s) => Math.min(m, s.level), 9) || 1;
  return { sections: nextSections, clusterLevel };
}

export default function BodyTest2() {
  const [style, setStyle] = useState("Auto");
  const [time, setTime] = useState("Standard");
  const [focus, setFocus] = useState("Balanced");
  const [gear, setGear] = useState(() => new Set());
  const [tree, setTree] = useState(() => deriveLevels(createInitialTree()));

  const currentTierIndex = clamp(tree.clusterLevel - 1, 0, TIERS.length - 1);
  const currentTier = TIERS[currentTierIndex];

  // Demo stats for left rail
  const subStats = useMemo(
    () => [
      ["Strength", 58],
      ["Endurance", 44],
      ["Mobility", 36],
      ["Balance", 29],
      ["Recovery", 51],
    ],
    []
  );
  const stagePct = 10 + currentTierIndex * 10; // just to visualize change

  function toggleGear(label) {
    const next = new Set(gear);
    next.has(label) ? next.delete(label) : next.add(label);
    setGear(next);
  }

  function incSub(sectionIdx, subIdx) {
    setTree((prev) => {
      const sectionsCopy = prev.sections.map((s) => ({
        ...s,
        subs: s.subs.map((x) => ({ ...x })),
      }));
      const sub = sectionsCopy[sectionIdx].subs[subIdx];
      sub.level = clamp(sub.level + 1, 1, 9);
      return deriveLevels(sectionsCopy);
    });
  }

  function decSub(sectionIdx, subIdx) {
    setTree((prev) => {
      const sectionsCopy = prev.sections.map((s) => ({
        ...s,
        subs: s.subs.map((x) => ({ ...x })),
      }));
      const sub = sectionsCopy[sectionIdx].subs[subIdx];
      sub.level = clamp(sub.level - 1, 1, 9);
      return deriveLevels(sectionsCopy);
    });
  }

  return (
    <div className="bg-dark text-light min-vh-100">
      {/* Navbar */}
      <nav className="navbar navbar-dark bg-black border-bottom border-secondary sticky-top">
        <div className="container-fluid">
          <div className="d-flex align-items-center gap-2">
            <div className="d-grid place-items-center border border-secondary rounded-3" style={{width:32,height:32,fontSize:12}}>SL</div>
            <span className="fw-semibold">Solo Leveling</span>
          </div>
          <ul className="nav nav-pills small">
            {[ ["Body", true], ["Mind", false], ["Spirit", false], ["Knowledge", false] ].map(([label, active]) => (
              <li key={label} className="nav-item">
                <span className={`nav-link ${active ? "active" : "text-secondary"}`}>{label}</span>
              </li>
            ))}
          </ul>
          <span className="small text-secondary">v0 • Gating Demo</span>
        </div>
      </nav>

      <div className="container py-4">
        <div className="row g-3">
          {/* Left Rail */}
          <div className="col-12 col-md-3">
            <div className="card bg-black border-secondary mb-3">
              <div className="card-body">
                <div className="small text-secondary fw-semibold">Body (Cluster) Level</div>
                <div className="d-flex align-items-baseline gap-2 mt-1">
                  <div className="h3 m-0">{tree.clusterLevel}</div>
                  <div className="small text-secondary">(derived from sections)</div>
                </div>
                <div className="progress mt-3" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={stagePct}>
                  <div className="progress-bar bg-secondary" style={{width: `${stagePct}%`}} />
                </div>
                <div className="d-flex justify-content-between small text-secondary mt-2">
                  <span>Current Tier</span>
                  <span>{currentTier}</span>
                </div>
              </div>
            </div>

            <div className="card bg-black border-secondary mb-3">
              <div className="card-body">
                <div className="small text-secondary fw-semibold">Sub‑stats</div>
                <div className="mt-2 d-flex flex-column gap-2">
                  {subStats.map(([label, pct]) => (
                    <div key={label}>
                      <div className="d-flex justify-content-between small text-secondary"><span>{label}</span><span>{pct}%</span></div>
                      <div className="progress" aria-label={`${label} progress`}>
                        <div className="progress-bar bg-secondary" style={{width: `${pct}%`}} />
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
                  {"SMTWTFS".split("").map((d,i) => (
                    <div key={i} className="col">
                      <div className="border border-secondary rounded d-grid" style={{placeItems:"center", aspectRatio:"1/1"}}>{d}</div>
                    </div>
                  ))}
                </div>
                <div className="small text-secondary mt-2">Grey = rest · Highlight = session planned</div>
              </div>
            </div>
          </div>

          {/* Main Column */}
          <div className="col-12 col-md-6">
            {/* Difficulty Tier (LOCKED) */}
            <div className="card bg-black border-secondary mb-3">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <h6 className="m-0 text-secondary">Difficulty Tier</h6>
                  <div className="small text-secondary">Locked · derived from Cluster level</div>
                </div>
                <div className="mt-3 d-flex flex-wrap gap-2">
                  {TIERS.map((t, idx) => (
                    <button
                      key={t}
                      className={`btn btn-sm ${idx===currentTierIndex?"btn-light":"btn-outline-secondary"}`}
                      disabled
                      title="Tier is gated by section→cluster levels"
                    >{t}</button>
                  ))}
                </div>
                <div className="mt-3 p-3 border border-secondary rounded small text-secondary">
                  Current: <span className="text-light fw-semibold">{currentTier}</span> · Raise **all sections** to level {currentTierIndex+2} to unlock next tier.
                </div>
              </div>
            </div>

            {/* Program Settings */}
            <div className="card bg-black border-secondary mb-3">
              <div className="card-body">
                <h6 className="text-secondary">Program Settings</h6>
                <div className="row g-3 mt-1">
                  {/* Style */}
                  <div className="col-12 col-sm-4">
                    <div className="border border-secondary rounded p-2 h-100">
                      <div className="small text-secondary mb-2">Style</div>
                      <div className="d-flex flex-wrap gap-2">
                        {KNOBS.style.map((s) => (
                          <button key={s} onClick={() => setStyle(s)} className={`btn btn-sm ${s===style?"btn-light":"btn-outline-secondary"}`}>{s}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                  {/* Time */}
                  <div className="col-12 col-sm-4">
                    <div className="border border-secondary rounded p-2 h-100">
                      <div className="small text-secondary mb-2">Time</div>
                      <div className="d-flex flex-wrap gap-2">
                        {KNOBS.time.map((s) => (
                          <button key={s} onClick={() => setTime(s)} className={`btn btn-sm ${s===time?"btn-light":"btn-outline-secondary"}`}>{s}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                  {/* Focus */}
                  <div className="col-12 col-sm-4">
                    <div className="border border-secondary rounded p-2 h-100">
                      <div className="small text-secondary mb-2">Focus</div>
                      <div className="d-flex flex-wrap gap-2">
                        {KNOBS.focus.map((s) => (
                          <button key={s} onClick={() => setFocus(s)} className={`btn btn-sm ${s===focus?"btn-light":"btn-outline-secondary"}`}>{s}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Equipment */}
                <div className="border border-secondary rounded p-2 mt-3">
                  <div className="small text-secondary mb-2">Available Equipment</div>
                  <div className="d-flex flex-wrap gap-2">
                    {EQUIPMENT.map((e) => {
                      const active = gear.has(e);
                      return (
                        <button
                          key={e}
                          onClick={() => toggleGear(e)}
                          className={`btn btn-sm ${active?"btn-light":"btn-outline-secondary"}`}
                        >{e}</button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Skill Tree — Sections & Subsections with levels */}
            <div className="card bg-black border-secondary mb-3">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <h6 className="m-0 text-secondary">Body Skill Tree</h6>
                  <div className="small text-secondary">9 sections · Section lvl = min(sub‑lvls)</div>
                </div>
                <div className="row g-3 mt-1">
                  {tree.sections.map((sec, sIdx) => (
                    <div key={sec.name} className="col-12 col-sm-6 col-lg-4">
                      <div className="border border-secondary rounded p-2 h-100">
                        <div className="d-flex justify-content-between align-items-center">
                          <div className="fw-semibold small">{sec.name}</div>
                          <span className="badge text-bg-secondary">Lvl {sec.level}</span>
                        </div>
                        <div className="d-flex flex-column gap-1 mt-2">
                          {sec.subs.map((sub, i) => (
                            <div key={sub.name} className="d-flex align-items-center justify-content-between gap-2">
                              <span className="badge bg-secondary-subtle text-secondary-emphasis border border-secondary text-truncate">{sub.name}</span>
                              <div className="d-flex align-items-center gap-1">
                                <button className="btn btn-sm btn-outline-secondary" onClick={() => decSub(sIdx, i)} aria-label="Decrease level">−</button>
                                <span className="badge text-bg-dark">{sub.level}</span>
                                <button className="btn btn-sm btn-light" onClick={() => incSub(sIdx, i)} aria-label="Increase level">+</button>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="row g-2 mt-2 small text-secondary">
                          {["Bronze","Silver","Gold"].map((s) => (
                            <div key={s} className="col-4">
                              <div className="rounded border border-2 border-secondary" style={{borderStyle:"dashed", height:32}}>
                                <div className="d-flex justify-content-center align-items-center h-100">{s}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Today's Workout (placeholder) */}
            <div className="card bg-black border-secondary mb-3">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <h6 className="m-0 text-secondary">Today’s Workout</h6>
                  <div className="small text-secondary">auto‑generated from tier, knobs & equipment</div>
                </div>
                <div className="row g-2 mt-2">
                  {[
                    ["Warm‑up", "5–8 min dynamic prep"],
                    ["Primary", "Compound pattern · 3–4 sets"],
                    ["Secondary", "Accessory A · 2–3 sets"],
                    ["Support", "Accessory B · 2–3 sets"],
                    ["Finisher", "Short metabolic · 4–6 min"],
                    ["Cooldown", "Breathing + mobility · 3–5 min"],
                  ].map(([title, hint], idx) => (
                    <div key={idx} className="col-12 col-sm-6">
                      <div className="p-2 rounded border border-2 border-secondary" style={{borderStyle:"dashed"}}>
                        <div className="small fw-semibold">{title}</div>
                        <div className="small text-secondary">{hint}</div>
                        <div className="row g-2 mt-1 text-secondary small">
                          <div className="col">
                            <div className="border border-secondary rounded d-grid" style={{height:36, placeItems:"center"}}>Block</div>
                          </div>
                          <div className="col">
                            <div className="border border-secondary rounded d-grid" style={{height:36, placeItems:"center"}}>Block</div>
                          </div>
                          <div className="col">
                            <div className="border border-secondary rounded d-grid" style={{height:36, placeItems:"center"}}>Block</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="d-flex justify-content-between align-items-center mt-3">
                  <button className="btn btn-outline-light">Start Session</button>
                  <div className="small text-secondary">Tier is read‑only; leveling comes from sections → cluster.</div>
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
                  Raise the **lowest** subsections first. Current tier: <span className="text-light">{currentTier}</span>.
                  {tree.clusterLevel<9 ? (
                    <div className="mt-2">To unlock <span className="text-light">{TIERS[currentTierIndex+1]}</span>, bring every section to level <span className="text-light">{currentTierIndex+2}</span>.</div>
                  ) : (
                    <div className="mt-2">Maxed out. Consider capstone challenges.</div>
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
                        <span>~{35 + i * 3} min</span>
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

      {/* Level‑up Toast */}
      <div style={{position:"fixed", bottom:16, right:16, zIndex:1050}}>
        <div className="border border-secondary rounded bg-black px-3 py-2 small shadow">
          <strong>Level Up!</strong> <span className="text-secondary">Strength +1 · New challenge unlocked</span>
        </div>
      </div>
    </div>
  );
}
