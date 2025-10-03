// Settings.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

/** SETTINGS PAGE (self-contained)
 * - Profile basics (preview only)
 * - Appearance (theme, contrast, font scale, scanlines)
 * - Gameplay & Questing (voice, mode preference, time budget, daily quests, chips, session builder)
 * - Equipment (owned gear)
 * - Notifications (desktop permission stub)
 * - Accessibility (reduced motion)
 * - Data (persist to localStorage, export, import, reset)
 */

const CLUSTER_COLORS = {
  Body: "#00E5A8",
  Mind: "#7C4DFF",
  Spirit: "#FF6EA8",
  Knowledge: "#40C4FF",
};
const rgba=(hex,a)=>{const c=hex.replace("#","");const n=parseInt(c.length===3?c.split("").map(x=>x+x).join(""):c,16);const r=(n>>16)&255,g=(n>>8)&255,b=n&255;return `rgba(${r},${g},${b},${a})`;};

const DEFAULT_SETTINGS = {
  profileName: "Your Name",
  profileRank: "Initiate",
  theme: "theme-aurora",         // "theme-aurora" | "theme-cyberpunk"
  highContrast: false,
  fontScale: 1.0,                 // 0.9 – 1.2
  scanlines: false,

  voice: "Guildmaster",           // "Guildmaster" | "Oracle"
  modePref: "Balanced",           // "Balanced" | "Calisthenics" | "Equipment"
  timeBudget: "Standard",         // "Quick" | "Standard" | "Long"
  dailyQuestsTarget: 4,           // 3 – 6
  showCompositionChips: true,
  sessionBuilderOnAccept: true,

  ownedEquipment: [
    // examples; toggle below
    "Dumbbells",
    "Kettlebell",
    "Resistance Bands",
    "Pull-up Bar",
  ],

  reducedMotion: false,
  notificationsEnabled: false,

  persistLocal: false,            // when true -> save to localStorage
};

// Equipment catalog for toggles
const EQUIP_CATALOG = [
  "Dumbbells", "Kettlebell", "Barbell", "Weight Plates", "Bench",
  "Pull-up Bar", "Gym Rings", "Resistance Bands", "Jump Rope",
  "Bosu/Balancer", "Treadmill", "Bike/Spin", "Rower/Erg", "Sled",
];

export default function SettingsTest1(){
  const [theme, setTheme] = useState("theme-aurora");
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [toast, setToast] = useState(null);

  // Load from localStorage on mount
  useEffect(()=>{
    try{
      const raw = localStorage.getItem("ascend.settings");
      if(raw){
        const parsed = JSON.parse(raw);
        setSettings({...DEFAULT_SETTINGS, ...parsed});
        setTheme(parsed.theme || "theme-aurora");
      }
    }catch(e){ /* ignore */ }
  },[]);

  // Persist if enabled
  useEffect(()=>{
    if(!settings.persistLocal) return;
    try{
      localStorage.setItem("ascend.settings", JSON.stringify(settings));
    }catch(e){ /* ignore */ }
  },[settings]);

  const showToast=(msg)=>{ setToast(msg); setTimeout(()=>setToast(null),1500); };

  // Handlers
  const update = (patch)=> setSettings(s=>({...s, ...patch}));

  const toggleEquip = (name)=>{
    setSettings(s=>{
      const has = s.ownedEquipment.includes(name);
      const owned = has ? s.ownedEquipment.filter(x=>x!==name) : [...s.ownedEquipment, name];
      return {...s, ownedEquipment: owned};
    });
  };

  const exportSettings = ()=>{
    const blob = new Blob([JSON.stringify(settings, null, 2)], {type:"application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "ascend-settings.json"; a.click();
    URL.revokeObjectURL(url);
    showToast("Settings exported");
  };

  const importRef = useRef(null);
  const importSettings = (file)=>{
    const reader = new FileReader();
    reader.onload = e=>{
      try{
        const parsed = JSON.parse(e.target.result);
        setSettings({...DEFAULT_SETTINGS, ...parsed});
        setTheme(parsed.theme || "theme-aurora");
        showToast("Settings imported");
      }catch(err){
        showToast("Invalid file");
      }
    };
    reader.readAsText(file);
  };

  const resetSettings = ()=>{
    setSettings(DEFAULT_SETTINGS);
    setTheme("theme-aurora");
    showToast("Settings reset");
  };

  const requestNotifications = async()=>{
    if(!("Notification" in window)){
      showToast("Notifications not supported");
      return;
    }
    try{
      const perm = await Notification.requestPermission();
      if(perm === "granted"){
        update({ notificationsEnabled: true });
        new Notification("Notifications enabled for Ascend");
      }else{
        update({ notificationsEnabled: false });
        showToast("Permission denied");
      }
    }catch{
      showToast("Permission error");
    }
  };

  const themeName = settings.theme === "theme-cyberpunk" ? "Cyberpunk" : "Aurora";

  return (
    <div data-bs-theme="dark" className={theme} style={{fontSize: `${settings.fontScale*16}px`}}>
      <div className={`cp-bg min-vh-100 ${settings.scanlines ? "cp-scanlines" : ""}`}>

        {/* NAV (simple) */}
        <nav className="navbar navbar-dark sticky-top">
          <div className="container-xxl py-2">
            <div className="d-flex align-items-center justify-content-between gap-3">
              <div className="d-flex align-items-center gap-2">
                <div className="d-grid place-items-center border rounded-3" style={{borderColor:"var(--line)",width:36,height:36,fontSize:12}}>A</div>
                <span className="fs-5 fw-semibold">Ascend</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <span className="badge text-bg-dark">{`Rank: ${settings.profileRank}`}</span>
                <span className="text-secondary small">{`Adventurer: ${settings.profileName}`}</span>
              </div>
            </div>
          </div>
        </nav>

        {/* PAGE */}
        <div className="container-xxl py-4 qp">
          <style>{`
            .qp .card{border:1px solid var(--line);border-radius:16px;background:linear-gradient(180deg,rgba(17,26,46,.9),rgba(17,26,46,.82));box-shadow:0 10px 30px rgba(0,0,0,.25),inset 0 0 0 1px rgba(255,255,255,.03)}
            .qp .head{font-weight:600;letter-spacing:.2px}
            .qp .sub{color:var(--muted);font-size:.92rem}
            .qp .chip{border:1px solid var(--line);border-radius:10px;padding:.24rem .6rem;font-size:.82rem;color:var(--muted);background:rgba(255,255,255,.03)}
            .qp .pill{border:1px solid var(--line);border-radius:999px;padding:.16rem .55rem;font-size:.8rem;color:var(--text);background:rgba(255,255,255,.03)}
            .qp .btn-ghost{background:rgba(255,255,255,.03);border:1px solid var(--line)}
            .qp .bar{height:10px;border:1px solid var(--line);border-radius:999px;background:rgba(255,255,255,.06);overflow:hidden}
            .qp .bar>div{height:100%}
            .top-border{border-top:2px solid ${rgba(CLUSTER_COLORS.Body,.35)}}
            .accent-box{border:1px solid var(--line);border-radius:12px;background:rgba(255,255,255,.03);padding:.6rem .8rem}
            .cp-scanlines{background-image:linear-gradient(rgba(255,255,255,.04) 1px, transparent 1px);background-size:100% 3px}
            .color-swatch{width:18px;height:18px;border-radius:4px;border:1px solid var(--line)}
          `}</style>

          {/* Header */}
          <div className="card p-4 top-border mb-4">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <div className="head">Settings</div>
                <div className="sub">Tune the look, feel, and behavior of Ascend</div>
              </div>
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <span className="chip">Theme: {themeName}</span>
                <span className="chip">Voice: {settings.voice}</span>
                <span className="chip">Mode: {settings.modePref}</span>
                <span className="chip">Time: {settings.timeBudget}</span>
              </div>
            </div>
          </div>

          {/* Profile */}
          <div className="card p-4">
            <div className="head">Profile</div>
            <div className="sub">This is how you appear across the app</div>
            <div className="row g-3 mt-2">
              <div className="col-md-6">
                <label className="form-label small">Display Name</label>
                <input
                  className="form-control bg-black text-light border-secondary"
                  value={settings.profileName}
                  onChange={(e)=>update({profileName:e.target.value})}
                  placeholder="Enter your name"
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small">Rank</label>
                <select
                  className="form-select bg-black text-light border-secondary"
                  value={settings.profileRank}
                  onChange={(e)=>update({profileRank:e.target.value})}
                >
                  {["Initiate", "Acolyte", "Adept", "Veteran", "Master"].map(r=>(
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Preview */}
            <div className="accent-box mt-3 d-flex align-items-center gap-2">
              <div className="d-grid place-items-center border rounded-3" style={{borderColor:"var(--line)",width:36,height:36,fontSize:12}}>
                {settings.profileName.slice(0,1).toUpperCase()}
              </div>
              <div>
                <div className="fw-semibold">{settings.profileName}</div>
                <div className="sub">Rank: {settings.profileRank}</div>
              </div>
            </div>
          </div>

          {/* Appearance */}
          <div className="card p-4 mt-4">
            <div className="head">Appearance</div>
            <div className="sub">Colors, contrast, and readability</div>

            <div className="row g-3 mt-2">
              <div className="col-md-6">
                <label className="form-label small">Theme</label>
                <div className="d-flex gap-2">
                  <button
                    className={`btn btn-sm ${settings.theme==="theme-aurora"?"btn-success":"btn-outline-secondary"}`}
                    onClick={()=>{update({theme:"theme-aurora"}); setTheme("theme-aurora");}}
                  >
                    Aurora
                  </button>
                  <button
                    className={`btn btn-sm ${settings.theme==="theme-cyberpunk"?"btn-success":"btn-outline-secondary"}`}
                    onClick={()=>{update({theme:"theme-cyberpunk"}); setTheme("theme-cyberpunk");}}
                  >
                    Cyberpunk
                  </button>
                </div>
              </div>

              <div className="col-md-6">
                <label className="form-label small">High Contrast Text</label><br/>
                <div className="form-check form-switch">
                  <input className="form-check-input" type="checkbox"
                    checked={settings.highContrast}
                    onChange={(e)=>update({highContrast:e.target.checked})}
                  />
                  <label className="form-check-label sub">Boost text contrast for readability</label>
                </div>
              </div>

              <div className="col-md-6">
                <label className="form-label small">Font Scale ({settings.fontScale.toFixed(2)}x)</label>
                <input className="form-range" min="0.9" max="1.2" step="0.01"
                  value={settings.fontScale}
                  onChange={(e)=>update({fontScale: Number(e.target.value)})}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small">Scanlines</label><br/>
                <div className="form-check form-switch">
                  <input className="form-check-input" type="checkbox"
                    checked={settings.scanlines}
                    onChange={(e)=>update({scanlines:e.target.checked})}
                  />
                  <label className="form-check-label sub">Retro CRT vibe</label>
                </div>
              </div>
            </div>

            {/* Theme Preview */}
            <div className="accent-box mt-3">
              <div className="sub mb-2">Preview</div>
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <span className="chip">Chip</span>
                <span className="pill">Pill</span>
                <div className="bar" style={{width:200}}><div style={{width:"45%",background:CLUSTER_COLORS.Body}}/></div>
                <div className="d-flex align-items-center gap-2 ms-auto">
                  {Object.entries(CLUSTER_COLORS).map(([k,v])=>(
                    <span key={k} className="color-swatch" title={k} style={{background:v}} />
                  ))}
                </div>
              </div>
            </div>

            {/* High contrast CSS hook */}
            {settings.highContrast && (
              <style>{`
                :root { --text: #EAF2FF; --muted: #C9D7FF; }
                body { color: var(--text); }
              `}</style>
            )}
          </div>

          {/* Gameplay & Questing */}
          <div className="card p-4 mt-4">
            <div className="head">Gameplay & Questing</div>
            <div className="sub">How the board behaves and how guidance speaks</div>

            <div className="row g-3 mt-2">
              <div className="col-md-4">
                <label className="form-label small">Voice</label>
                <div className="d-flex gap-2 flex-wrap">
                  {["Guildmaster","Oracle"].map(v=>(
                    <button
                      key={v}
                      className={`btn btn-sm ${settings.voice===v?"btn-success":"btn-outline-secondary"}`}
                      onClick={()=>update({voice:v})}
                    >{v}</button>
                  ))}
                </div>
              </div>

              <div className="col-md-4">
                <label className="form-label small">Default Mode</label>
                <div className="d-flex gap-2 flex-wrap">
                  {["Balanced","Calisthenics","Equipment"].map(v=>(
                    <button
                      key={v}
                      className={`btn btn-sm ${settings.modePref===v?"btn-success":"btn-outline-secondary"}`}
                      onClick={()=>update({modePref:v})}
                    >{v}</button>
                  ))}
                </div>
              </div>

              <div className="col-md-4">
                <label className="form-label small">Default Time Budget</label>
                <div className="d-flex gap-2 flex-wrap">
                  {["Quick","Standard","Long"].map(v=>(
                    <button
                      key={v}
                      className={`btn btn-sm ${settings.timeBudget===v?"btn-success":"btn-outline-secondary"}`}
                      onClick={()=>update({timeBudget:v})}
                    >{v}</button>
                  ))}
                </div>
              </div>

              <div className="col-md-4">
                <label className="form-label small">Daily Quests Target</label>
                <input className="form-range" min={3} max={6} step={1}
                  value={settings.dailyQuestsTarget}
                  onChange={(e)=>update({dailyQuestsTarget: Number(e.target.value)})}
                />
                <div className="sub">Target: {settings.dailyQuestsTarget} quests/day</div>
              </div>

              <div className="col-md-4">
                <label className="form-label small">Board Composition Chips</label><br/>
                <div className="form-check form-switch">
                  <input className="form-check-input" type="checkbox"
                    checked={settings.showCompositionChips}
                    onChange={(e)=>update({showCompositionChips:e.target.checked})}
                  />
                  <label className="form-check-label sub">Show “Blocker ✓ / Foundation ✓” chips</label>
                </div>
              </div>

              <div className="col-md-4">
                <label className="form-label small">Open Session Builder on Accept</label><br/>
                <div className="form-check form-switch">
                  <input className="form-check-input" type="checkbox"
                    checked={settings.sessionBuilderOnAccept}
                    onChange={(e)=>update({sessionBuilderOnAccept:e.target.checked})}
                  />
                  <label className="form-check-label sub">Quick start after accepting a quest</label>
                </div>
              </div>
            </div>
          </div>

          {/* Equipment */}
          <div className="card p-4 mt-4">
            <div className="head">Equipment</div>
            <div className="sub">Select what you have access to; quests will adapt later</div>

            <div className="d-flex flex-wrap gap-2 mt-2">
              {EQUIP_CATALOG.map(e=>{
                const active = settings.ownedEquipment.includes(e);
                return (
                  <button
                    key={e}
                    className={`btn btn-sm ${active?"btn-success":"btn-outline-secondary"}`}
                    onClick={()=>toggleEquip(e)}
                    title={active?"Click to remove":"Click to add"}
                  >
                    {e}
                  </button>
                );
              })}
            </div>

            <div className="accent-box mt-3 d-flex align-items-center gap-2">
              <span className="sub">Owned:</span>
              <div className="d-flex flex-wrap gap-2">
                {settings.ownedEquipment.length
                  ? settings.ownedEquipment.map(e=><span key={e} className="chip">{e}</span>)
                  : <span className="sub">None selected</span>}
              </div>
            </div>
          </div>

          {/* Notifications & Accessibility */}
          <div className="card p-4 mt-4">
            <div className="row g-3">
              <div className="col-md-6">
                <div className="head">Notifications</div>
                <div className="sub">Desktop reminders for resets and active quests</div>
                <div className="d-flex gap-2 mt-2">
                  <button className="btn btn-sm btn-outline-secondary" onClick={requestNotifications}>
                    {settings.notificationsEnabled ? "Notifications Enabled" : "Enable Desktop Notifications"}
                  </button>
                </div>
                <div className="sub mt-2">Daily reset: 12:00 AM (local)</div>
              </div>

              <div className="col-md-6">
                <div className="head">Accessibility</div>
                <div className="sub">Make the experience more comfortable</div>
                <div className="form-check form-switch mt-2">
                  <input className="form-check-input" type="checkbox"
                    checked={settings.reducedMotion}
                    onChange={(e)=>update({reducedMotion:e.target.checked})}
                  />
                  <label className="form-check-label sub">Reduce motion</label>
                </div>
              </div>
            </div>
          </div>

          {/* Data & Device */}
          <div className="card p-4 mt-4">
            <div className="head">Data & Device</div>
            <div className="sub">Control what’s stored on this device</div>

            <div className="row g-3 mt-2">
              <div className="col-md-4">
                <div className="form-check form-switch">
                  <input className="form-check-input" type="checkbox"
                    checked={settings.persistLocal}
                    onChange={(e)=>update({persistLocal:e.target.checked})}
                  />
                  <label className="form-check-label">Persist settings on this device</label>
                </div>
                <div className="sub">Saves to localStorage</div>
              </div>

              <div className="col-md-8 d-flex flex-wrap gap-2">
                <button className="btn btn-sm btn-outline-secondary" onClick={exportSettings}>Export</button>
                <button className="btn btn-sm btn-outline-secondary" onClick={()=>importRef.current?.click()}>Import</button>
                <input ref={importRef} type="file" accept="application/json" hidden onChange={(e)=>{const f=e.target.files?.[0]; if(f) importSettings(f); e.target.value="";}} />
                <button className="btn btn-sm btn-outline-danger" onClick={resetSettings}>Reset to Defaults</button>
              </div>
            </div>
          </div>

          {/* Hints */}
          <div className="sub mt-3">Tip: Gameplay settings influence recommendations only after we wire them to the board logic.</div>

          {toast && <div className="toast position-fixed end-0 bottom-0 m-3 bg-dark text-light border rounded px-3 py-2" style={{zIndex:1060,borderColor:"var(--line)"}}>{toast}</div>}
        </div>
      </div>
    </div>
  );
}
