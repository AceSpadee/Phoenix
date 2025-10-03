// ChallengesHub.jsx
import React, { useMemo, useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

/** Hub = foyer. Show previews & jump to per-cluster boards. */

// palette
const CLUSTER_COLORS = {
  Body: "#00E5A8",
  Mind: "#FF5CC8",
  Spirit: "#7C6BFF",
  Knowledge: "#FFC542",
};
const rgba = (hex, a) => {
  const c = hex.replace("#", "");
  const n = parseInt(c.length === 3 ? c.split("").map(x=>x+x).join("") : c, 16);
  const r=(n>>16)&255,g=(n>>8)&255,b=n&255;
  return `rgba(${r},${g},${b},${a})`;
};
const randInt = (a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const msToMidnight = () => {
  const n=new Date(), t=new Date(n); t.setDate(t.getDate()+1); t.setHours(0,0,0,0); return t-n;
};

// simple Body seed (demo)
const BODY_SECTIONS = [
  "Strength","Endurance","Agility","Flexibility & Mobility",
  "Balance & Stability","Performance","Specialized Skills",
  "Health & Vitality","Integrated Mastery / Capstone",
];

export default function ChallengesHubTest1(){
  const [theme] = useState("theme-aurora"); // or theme-cyberpunk
  const user = { name:"Your Name", rank:"Initiate", level:1 };

  const [sections] = useState(()=>BODY_SECTIONS.map(n=>({
    name:n, level:1, xp: n==="Integrated Mastery / Capstone" ? 3 : randInt(6,32)
  })));

  const bodyGate = useMemo(()=>Math.min(...sections.map(s=>s.level)),[sections]);
  const bodyAvg  = useMemo(()=>Math.round(sections.reduce((a,s)=>a+s.xp,0)/sections.length),[sections]);

  // reset chips
  const [resetIn, setResetIn] = useState("");
  useEffect(()=>{
    const tick=()=>{ const ms=msToMidnight(); const h=Math.floor(ms/3600000); const m=Math.floor((ms%3600000)/60000); setResetIn(`${h}h ${m}m`); };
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

        <div className="container-xxl py-4 hub">
          <style>{`
            .hub .card{border:1px solid var(--line);border-radius:16px;background:linear-gradient(180deg,rgba(17,26,46,.9),rgba(17,26,46,.82));box-shadow:0 10px 30px rgba(0,0,0,.25),inset 0 0 0 1px rgba(255,255,255,.03)}
            .hub .head{font-weight:600;letter-spacing:.2px}
            .hub .sub{color:var(--muted);font-size:.92rem}
            .hub .chip{border:1px solid var(--line);border-radius:10px;padding:.24rem .6rem;font-size:.82rem;color:var(--muted);background:rgba(255,255,255,.03)}
            .hub .pill{border:1px solid var(--line);border-radius:999px;padding:.16rem .55rem;font-size:.8rem;color:var(--text);background:rgba(255,255,255,.03)}
            .hub .bar{height:10px;border:1px solid var(--line);border-radius:999px;background:rgba(255,255,255,.06);overflow:hidden}
            .hub .bar>div{height:100%}
            .hub .q-card{border:1px solid var(--line);border-radius:12px;background:rgba(255,255,255,.03)}
            .hub .ghost{opacity:.65;filter:saturate(.9);pointer-events:none;position:relative}
            .hub .corner{position:absolute;top:10px;right:10px}
            .hub .btn-ghost{background:rgba(255,255,255,.03);border:1px solid var(--line)}
          `}</style>

          {/* Header */}
          <div className="card p-4">
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
              <div>
                <div className="head">Challenges Hub</div>
                <div className="sub">Pick a cluster to open its full quest board.</div>
              </div>
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <span className="chip">Daily reset in {resetIn}</span>
                <span className="chip">Spins/cluster: 2</span>
              </div>
            </div>
          </div>

          {/* BODY (live preview) */}
          <div className="card p-4 mt-4">
            <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
              <div>
                <div className="head">Body</div>
                <div className="sub">Gate min: Lv {bodyGate} • Avg section XP: {bodyAvg}/100</div>
              </div>
              <button
                className="btn btn-sm btn-outline-secondary btn-ghost"
                onClick={()=>{ /* hook your router here */ /* e.g. navigate("/challenges/body") */ }}
                title="Go to Body board"
              >Open Body Board</button>
            </div>

            {/* 3 weakest sections preview */}
            <div className="row g-3 mt-2">
              {([...sections].sort((a,b)=>(a.level-b.level)||(a.xp-b.xp)).slice(0,3)).map(s=>(
                <div className="col-12" key={s.name}>
                  <div className="q-card p-3">
                    <div className="d-flex justify-content-between align-items-start">
                      <div className="d-flex align-items-center gap-2">
                        <span className="pill" style={{borderColor:rgba(CLUSTER_COLORS.Body,.5),color:CLUSTER_COLORS.Body,background:rgba(CLUSTER_COLORS.Body,.08)}}>Body</span>
                        <div className="head">{s.name}</div>
                      </div>
                      <span className="pill">Lv {s.level}</span>
                    </div>
                    <div className="mt-2">
                      <div className="bar"><div style={{width:`${s.xp}%`,background:CLUSTER_COLORS.Body}}/></div>
                      <div className="d-flex justify-content-between">
                        <span className="sub">Section XP</span>
                        <span className="sub">{s.xp}/100</span>
                      </div>
                    </div>
                    <div className="d-flex justify-content-end mt-2">
                      <button className="btn btn-sm btn-outline-secondary" disabled title="Open Body board to take quests">Accept (on board)</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* GHOSTED CARDS */}
          {["Mind","Spirit","Knowledge"].map(name=>{
            const color = CLUSTER_COLORS[name];
            return (
              <div className="card p-4 mt-4 ghost" key={name}>
                <span className="chip corner">Coming soon</span>
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                  <div>
                    <div className="head">{name}</div>
                    <div className="sub">Preview of how this cluster will look.</div>
                  </div>
                  <button className="btn btn-sm btn-outline-secondary btn-ghost" disabled>Open {name} Board</button>
                </div>
                <div className="row g-3 mt-2">
                  {[1,2].map(i=>(
                    <div className="col-12" key={i}>
                      <div className="q-card p-3">
                        <div className="d-flex justify-content-between align-items-start">
                          <div className="d-flex align-items-center gap-2">
                            <span className="pill" style={{borderColor:rgba(color,.5),color,background:rgba(color,.08)}}>{name}</span>
                            <div className="head">Sample Section</div>
                          </div>
                          <span className="pill">Lv 1</span>
                        </div>
                        <div className="mt-2">
                          <div className="bar"><div style={{width:`${i*12}%`,background:color}}/></div>
                          <div className="d-flex justify-content-between">
                            <span className="sub">Section XP</span>
                            <span className="sub">{i*12}/100</span>
                          </div>
                        </div>
                        <div className="d-flex justify-content-end mt-2">
                          <button className="btn btn-sm btn-outline-secondary" disabled>Accept (on board)</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
