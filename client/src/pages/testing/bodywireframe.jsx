import React, { useMemo, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

// Solo Leveling — Body Cluster Wireframe (Bootstrap version)
// Drop into src/App.jsx and run. Install Bootstrap: `npm i bootstrap`

const TIERS = [
  "Beginner",
  "Novice",
  "Apprentice",
  "Skilled",
  "Advanced",
  "Athlete",
  "Semi‑Pro",
  "Professional",
  "World‑Class",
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

// 9-section Body skill tree (from your diagram)
const SKILL_SECTIONS = [
  { name: "Strength", tags: ["Upper Body", "Lower Body", "Grip", "Core", "Isometric", "Functional Strength"] },
  { name: "Endurance", tags: ["Cardio", "Hybrid Tests", "Breathing Under Stress"] },
  { name: "Agility", tags: ["Agility Under Fatigue", "Body Awareness & Proprioception", "Reactive"] },
  { name: "Flexibility & Mobility", tags: ["Joint Mobility", "Functional Mobility"] },
  { name: "Balance & Stability", tags: ["Balance Holds", "Dynamic Balance", "Body Awareness"] },
  { name: "Performance", tags: ["Sport Performance", "Jump & Landing", "Hybrid Integration"] },
  { name: "Specialized Skills", tags: ["Bodyweight Mastery", "Applied Real-World", "Heroic/Extreme Feats", "Adventure/Expeditions"] },
  { name: "Health & Vitality", tags: ["Nutrition", "Sleep & Recovery", "Body Composition", "Biomarkers", "Healing & Regeneration"] },
  { name: "Integrated Mastery / Capstone", tags: ["Hybrid Integration", "Holistic Integration", "Applied Real-World"] },
];

export default function Bodywireframe() {
  const [tier, setTier] = useState("Beginner");
  const [style, setStyle] = useState("Auto");
  const [time, setTime] = useState("Standard");
  const [focus, setFocus] = useState("Balanced");
  const [gear, setGear] = useState(() => new Set());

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

  const stagePct = 62; // demo

  function toggleGear(label) {
    const next = new Set(gear);
    next.has(label) ? next.delete(label) : next.add(label);
    setGear(next);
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
          <span className="small text-secondary">v0 • Wireframe</span>
        </div>
      </nav>

      <div className="container py-4">
        <div className="row g-3">
          {/* Left Rail */}
          <div className="col-12 col-md-3">
            <div className="card bg-black border-secondary mb-3">
              <div className="card-body">
                <div className="small text-secondary fw-semibold">Body Level</div>
                <div className="d-flex align-items-baseline gap-2 mt-1">
                  <div className="h3 m-0">12</div>
                  <div className="small text-secondary">(Stage: Foundation)</div>
                </div>
                <div className="progress mt-3" role="progressbar" aria-label="XP" aria-valuemin={0} aria-valuemax={100} aria-valuenow={stagePct}>
                  <div className="progress-bar bg-secondary" style={{width: `${stagePct}%`}} />
                </div>
                <div className="d-flex justify-content-between small text-secondary mt-2">
                  <span>Current XP</span>
                  <span>620 / 1000</span>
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
            {/* Difficulty Tier */}
            <div className="card bg-black border-secondary mb-3">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <h6 className="m-0 text-secondary">Difficulty Tier</h6>
                  <div className="small text-secondary">Beginner → World‑Class</div>
                </div>
                <div className="mt-3 d-flex flex-wrap gap-2">
                  {TIERS.map((t) => (
                    <button
                      key={t}
                      onClick={() => setTier(t)}
                      className={`btn btn-sm ${t===tier ? "btn-light" : "btn-outline-secondary"}`}
                    >{t}</button>
                  ))}
                </div>
                <div className="mt-3 p-3 border border-secondary rounded small text-secondary">
                  Selected: <span className="text-light fw-semibold">{tier}</span> · Target RPE: <span className="text-light">6–7</span> · Sets: <span className="text-light">3–4</span> · Session Time: <span className="text-light">~{time === "Short" ? 25 : time === "Long" ? 55 : 40} min</span>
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

            {/* Skill Tree */}
            <div className="card bg-black border-secondary mb-3">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <h6 className="m-0 text-secondary">Body Skill Tree</h6>
                  <div className="small text-secondary">9 sections · Nodes unlock when tier gates are met</div>
                </div>
                <div className="row g-3 mt-1">
                  {SKILL_SECTIONS.map(({ name, tags }) => (
                    <div key={name} className="col-12 col-sm-6 col-lg-4">
                      <div className="border border-secondary rounded p-2 h-100">
                        <div className="fw-semibold small">{name}</div>
                        <div className="d-flex flex-wrap gap-1 mt-2">
                          {tags.map((t) => (
                            <span key={t} className="badge bg-secondary-subtle text-secondary-emphasis border border-secondary">{t}</span>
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

            {/* Today's Workout */}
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
                  <div className="small text-secondary">Timer & notes appear after starting</div>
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
                  Based on <span className="text-light">{tier}</span> + <span className="text-light">{style}</span> + <span className="text-light">{time}</span> + <span className="text-light">{focus}</span>
                  {gear.size ? (<><span> with </span><span className="text-light">{Array.from(gear).join(", ")}</span></>) : null}.
                  <div className="mt-2 rounded border border-secondary d-grid" style={{height:96, placeItems:"center"}}>Placeholder — guidance card</div>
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
                      <div className="progress mt-2" aria-label={`session ${i}`}>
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
