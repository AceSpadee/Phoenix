import React from "react";

/**
 * DASHBOARD — GUILD BOARD WIREFRAME (single file)
 * - One column (no sidebar), medium density
 * - Tone: disciplined/calm, mystical-cyberpunk accents
 * - Focus: Accept Main Quest; cluster progress; one target per cluster; daily quests; achievements
 * - Purely structural: placeholders only; no app state required
 */
export default function DashTest3() {
  // Placeholder data for layout rhythm only
  const clusters = [
    { key: "Body",      stat: "STR", level: "Lv 1", pct: 24, desc: "Physical mastery" },
    { key: "Mind",      stat: "FOC", level: "Lv 1", pct: 0,  desc: "Attention & cognition" },
    { key: "Spirit",    stat: "WIL", level: "Lv 1", pct: 0,  desc: "Grit & composure" },
    { key: "Knowledge", stat: "INT", level: "Lv 1", pct: 0,  desc: "Skills & wisdom" },
  ];

  const perClusterTargets = [
    { cluster: "Body",      section: "Strength",             hint: "Raise L1 → L2", locked: false },
    { cluster: "Mind",      section: "Focus (Deep Work)",    hint: "Setup pomodoro", locked: true  },
    { cluster: "Spirit",    section: "Breath / Composure",   hint: "Box breathing",  locked: true  },
    { cluster: "Knowledge", section: "Skill / Study Habit",  hint: "15m reading",    locked: true  },
  ];

  const dailyQuests = [
    { tag: "Body",      title: "Push-up Ladder",      note: "2×(max−1), clean form",   xp: "~13 XP", locked: false },
    { tag: "Mind",      title: "Focus Sprint",        note: "10 min single-task",      xp: "~8 XP",  locked: true  },
    { tag: "Spirit",    title: "Respiration Drill",   note: "Box 4-4-4-4 × 5",         xp: "~6 XP",  locked: true  },
    { tag: "Knowledge", title: "Skill Read",          note: "15 min topic primer",     xp: "~7 XP",  locked: true  },
    { tag: "Body",      title: "Mobility Flow",       note: "Hips/shoulders 8 min",    xp: "~9 XP",  locked: false },
  ];

  const achievements = ["Strength L1", "First Session", "Warm-up Mastery"];

  return (
    <div className="container-xxl py-4 gb">
      <style>{`
        /* —— Scoped Guild Board wireframe styles —— */
        .gb .card-gb { border:1px solid var(--line); border-radius:16px;
          background: linear-gradient(180deg, rgba(17,26,46,.9), rgba(17,26,46,.82));
          box-shadow: 0 10px 30px rgba(0,0,0,.25), inset 0 0 0 1px rgba(255,255,255,.03);
        }
        .gb .head { font-weight:600; letter-spacing:.2px }
        .gb .sub { color: var(--muted); font-size:.9rem }
        .gb .pill { border:1px solid var(--line); border-radius:999px; padding:.18rem .6rem; font-size:.8rem; color:var(--text); background:rgba(255,255,255,.03) }
        .gb .chip { border:1px solid var(--line); border-radius:8px; padding:.22rem .5rem; font-size:.8rem; color:var(--muted); background:rgba(255,255,255,.03) }
        .gb .bar { height:12px; border:1px solid var(--line); border-radius:999px; background: rgba(255,255,255,.04); overflow:hidden }
        .gb .bar > div { height:100%; background: linear-gradient(90deg, var(--accent), #a6e6ff); }
        .gb .glass { background: rgba(255,255,255,.03); border:1px solid var(--line); border-radius:12px }
        .gb .accent { color: var(--accent) }
        .gb .cta { border-color: var(--line); }
        .gb .cta:hover { background: rgba(106,215,255,.12); }
        .gb .stamp { font-size:.75rem; color: var(--muted) }
        .gb .lock { opacity:.6; filter: saturate(.6) }
        .gb .board-title { font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto; letter-spacing:.4px }
        .gb .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace; }
        .gb .divider { height:1px; background: var(--line); opacity:.7 }
      `}</style>

      {/* GUILD BOARD HEADER */}
      <div className="card-gb p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
          <div>
            <div className="board-title head">Guild Board</div>
            <div className="sub">Accept quests. Level the four pillars. Become your best self.</div>
          </div>
          <div className="text-end">
            {/* Rank should live in the navbar long-term; shown here as a placeholder badge */}
            <div className="pill mono">Rank: Initiate</div>
            <div className="stamp mt-1">Adventurer: Your Name</div>
          </div>
        </div>

        {/* Main Quest card */}
        <div className="glass p-3 mt-3">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div className="d-flex align-items-center gap-2">
              <span className="pill">MAIN QUEST</span>
              <span className="head">Become Your Best Self</span>
            </div>
            <div className="d-flex align-items-center gap-2">
              <span className="stamp">Overall Level</span>
              <span className="pill">Lv 1</span>
              <button className="btn btn-sm btn-outline-secondary cta" disabled>Accept</button>
            </div>
          </div>
          <div className="bar mt-2"><div style={{ width: "18%" }}/></div>
          <div className="d-flex gap-2 mt-2 flex-wrap">
            <span className="chip">Next gate: All clusters to Lv 2</span>
            <span className="chip">Trials: Locked</span>
          </div>
        </div>
      </div>

      {/* CLUSTERS PROGRESS (must be visible) */}
      <div className="card-gb p-4 mt-4">
        <div className="d-flex justify-content-between align-items-center">
          <div className="head">Clusters</div>
          <div className="sub">Progress across Body · Mind · Spirit · Knowledge</div>
        </div>

        <div className="row g-3 mt-2">
          {clusters.map((c) => (
            <div className="col-md-6" key={c.key}>
              <div className="glass p-3 h-100">
                <div className="d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center gap-2">
                    <span className="pill">{c.key}</span>
                    <span className="stamp">{c.desc}</span>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <span className="stamp">{c.stat}</span>
                    <span className="pill">{c.level}</span>
                  </div>
                </div>
                <div className="bar mt-2"><div style={{ width: `${c.pct}%` }}/></div>
                <div className="d-flex justify-content-between mt-1">
                  <span className="stamp">0/{c.pct === 0 ? 100 : 100} XP</span>
                  <span className="stamp">{c.pct}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SUGGESTED TARGETS — one focus from each cluster (lowest-level section) */}
      <div className="card-gb p-4 mt-4">
        <div className="d-flex justify-content-between align-items-center">
          <div className="head">Suggested Targets</div>
          <div className="sub">One key section per cluster that needs work</div>
        </div>

        <div className="row g-3 mt-2">
          {perClusterTargets.map((t) => (
            <div className="col-md-6" key={t.cluster}>
              <div className={`glass p-3 h-100 ${t.locked ? "lock" : ""}`}>
                <div className="d-flex justify-content-between">
                  <div className="d-flex align-items-center gap-2">
                    <span className="pill">{t.cluster}</span>
                    <span className="head">{t.section}</span>
                  </div>
                  <span className="stamp">{t.locked ? "Locked (coming soon)" : "Unlocked"}</span>
                </div>
                <div className="d-flex align-items-center gap-2 mt-2">
                  <div className="bar flex-grow-1"><div style={{ width: t.cluster === "Body" ? "35%" : "0%" }}/></div>
                  <button className="btn btn-sm btn-outline-secondary cta" disabled>
                    {t.locked ? "View" : "Work on"}
                  </button>
                </div>
                <div className="stamp mt-1">{t.hint}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* DAILY QUEST BOARD — quests drawn from clusters that need work */}
      <div className="card-gb p-4 mt-4">
        <div className="d-flex justify-content-between align-items-center">
          <div className="head">Daily Quest Board</div>
          <div className="sub">Hand-picked from your weakest areas</div>
        </div>

        <div className="row g-3 mt-2">
          {dailyQuests.map((q, i) => (
            <div className="col-lg-6" key={i}>
              <div className={`glass p-3 ${q.locked ? "lock" : ""}`}>
                <div className="d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center gap-2">
                    <span className="pill">{q.tag}</span>
                    <span className="head">{q.title}</span>
                  </div>
                  <span className="stamp">Reward {q.xp}</span>
                </div>
                <div className="sub mt-1">{q.note}</div>
                <div className="d-flex align-items-center gap-2 mt-2">
                  <div className="bar flex-grow-1"><div style={{ width: q.locked ? "0%" : (q.tag === "Body" ? "40%" : "0%") }}/></div>
                  <button className="btn btn-sm btn-outline-secondary cta" disabled>
                    {q.locked ? "Locked" : "Accept"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ACHIEVEMENTS (chips) */}
      <div className="card-gb p-3 mt-4">
        <div className="d-flex justify-content-between align-items-center">
          <div className="head">Recent Achievements</div>
          <div className="sub">Cosmetics unlock later</div>
        </div>
        <div className="d-flex flex-wrap gap-2 mt-2">
          {achievements.map((a, i) => (
            <span className="chip" key={i}>🏅 {a}</span>
          ))}
        </div>
      </div>

      {/* FOOTER NOTE */}
      <div className="text-center mt-4 stamp">
        Dashboard wireframe · guild board vibe · placeholders only
      </div>
    </div>
  );
}
