// Settings.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

/** SETTINGS PAGE (quick-wins added)
 * - Profile: name (editable) + rank (read-only preview only)
 * - Appearance: theme, high contrast (text boost), font scale, scanlines, colorblind palette
 * - Units & Region: Imperial/Metric, date format, 12/24h (+ preview)
 * - Reset Time: HH:mm (affects streak/reset)
 * - Gameplay & Questing: voice, time budget, daily target, composition chips, session builder defaults
 * - Equipment: Calisthenics / Equipment (mutually exclusive)
 * - Notifications: granular toggles (reset / expiring / level-up) + permission
 * - Accessibility: reduced motion
 * - Privacy: 4-digit PIN (local), lock on launch, lock now
 * - Data & Device: persist toggle + reset
 */

const PALETTE_AURORA = {
  Body: "#00E5A8",
  Mind: "#7C4DFF",
  Spirit: "#FF6EA8",
  Knowledge: "#40C4FF",
};
const PALETTE_CBSAFE = {
  Body: "#00BFA5",     // teal
  Mind: "#1E88E5",     // blue
  Spirit: "#F57C00",   // orange
  Knowledge: "#7B1FA2" // purple
};
const rgba=(hex,a)=>{const c=hex.replace("#","");const n=parseInt(c.length===3?c.split("").map(x=>x+x).join(""):c,16);const r=(n>>16)&255,g=(n>>8)&255,b=n&255;return `rgba(${r},${g},${b},${a})`;};

const DEFAULT_SETTINGS = {
  // Identity
  profileName: "Your Name",
  profileRank: "Initiate",           // read-only

  // Look & feel
  theme: "theme-aurora",             // "theme-aurora" | "theme-cyberpunk"
  highContrast: false,               // text contrast boost
  colorblindPalette: false,          // use colorblind-friendly palette
  fontScale: 1.0,                    // 0.9 – 1.2
  scanlines: false,

  // Units & Region
  units: "Imperial",                 // "Imperial" | "Metric"
  dateFormat: "MM/DD/YYYY",          // "MM/DD/YYYY" | "DD/MM/YYYY"
  clock: "12h",                      // "12h" | "24h"

  // Reset time (local)
  resetTime: "00:00",                // HH:mm; default midnight

  // Gameplay & Questing
  voice: "Guildmaster",              // "Guildmaster" | "Oracle"
  timeBudget: "Standard",            // "Quick" | "Standard" | "Long"
  dailyQuestsTarget: 4,              // 3–6
  showCompositionChips: true,

  // Session Builder defaults
  sbAutoStartTimer: false,
  sbDefaultRpe: 6,
  sbShowWarmup: true,
  sbShowCooldown: true,
  sbConfirmOnFail: true,

  // Equipment mode (simplified)
  modePref: "Calisthenics",          // "Calisthenics" | "Equipment"

  // Notifications
  notificationsEnabled: false,       // OS permission granted
  notifyReset: true,
  notifyQuestExpiring: true,
  notifyLevelUp: true,

  // Accessibility
  reducedMotion: false,

  // Privacy lock (local only)
  privacyPinEnabled: false,
  privacyPin: "",                    // 4 digits (stored locally)
  privacyLockOnLaunch: false,

  // Storage
  persistLocal: false,
};

export default function SettingsTest3(){
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [theme, setTheme] = useState(DEFAULT_SETTINGS.theme);
  const [toast, setToast] = useState(null);

  // Local PIN entry overlay (test lock now)
  const [locked, setLocked] = useState(false);
  const [pinInput, setPinInput] = useState("");

  // Load from localStorage
  useEffect(()=>{
    try{
      const raw = localStorage.getItem("ascend.settings");
      if(raw){
        const parsed = JSON.parse(raw);
        const merged = {...DEFAULT_SETTINGS, ...parsed};
        setSettings(merged);
        setTheme(merged.theme || "theme-aurora");
        if(merged.privacyPinEnabled && merged.privacyLockOnLaunch){
          setLocked(true);
        }
      }
    }catch{/* ignore */}
  },[]);

  // Persist when enabled
  useEffect(()=>{
    if(!settings.persistLocal) return;
    try{
      localStorage.setItem("ascend.settings", JSON.stringify(settings));
    }catch{/* ignore */}
  },[settings]);

  const showToast=(msg)=>{ setToast(msg); setTimeout(()=>setToast(null),1500); };
  const update = (patch)=> setSettings(s=>({...s, ...patch}));

  const resetSettings = ()=>{
    setSettings(DEFAULT_SETTINGS);
    setTheme("theme-aurora");
    showToast("Settings reset");
  };

  // Notifications
  const requestNotifications = async()=>{
    if(!("Notification" in window)){
      showToast("Notifications not supported");
      return;
    }
    try{
      const perm = await Notification.requestPermission();
      const granted = perm === "granted";
      update({ notificationsEnabled: granted });
      if(granted) new Notification("Notifications enabled for Ascend");
      else showToast("Permission denied");
    }catch{
      showToast("Permission error");
    }
  };

  // Date/time preview
  const now = new Date();
  const previewDate = useMemo(()=>{
    const d = now;
    const mm = String(d.getMonth()+1).padStart(2,"0");
    const dd = String(d.getDate()).padStart(2,"0");
    const yyyy = d.getFullYear();
    return settings.dateFormat === "DD/MM/YYYY" ? `${dd}/${mm}/${yyyy}` : `${mm}/${dd}/${yyyy}`;
  },[settings.dateFormat]);

  const previewTime = useMemo(()=>{
    let h = now.getHours(), m = String(now.getMinutes()).padStart(2,"0");
    if(settings.clock==="24h"){
      return `${String(h).padStart(2,"0")}:${m}`;
    }else{
      const ampm = h>=12 ? "PM" : "AM";
      const hh = h%12 || 12;
      return `${hh}:${m} ${ampm}`;
    }
  },[settings.clock]);

  const palette = settings.colorblindPalette ? PALETTE_CBSAFE : PALETTE_AURORA;
  const themeName = settings.theme === "theme-cyberpunk" ? "Cyberpunk" : "Aurora";

  // PIN helpers
  const setPin = (p1, p2)=>{
    if(!/^\d{4}$/.test(p1)) return showToast("PIN must be 4 digits");
    if(p1 !== p2) return showToast("PINs do not match");
    update({ privacyPin: p1, privacyPinEnabled: true });
    showToast("PIN set");
  };
  const clearPin = ()=>{
    update({ privacyPinEnabled: false, privacyPin: "", privacyLockOnLaunch: false });
    showToast("Lock disabled");
  };
  const tryUnlock = ()=>{
    if(pinInput === settings.privacyPin){
      setLocked(false);
      setPinInput("");
      showToast("Unlocked");
    }else{
      showToast("Incorrect PIN");
    }
  };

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
            .top-border{border-top:2px solid ${rgba(palette.Body,.35)}}
            .accent-box{border:1px solid var(--line);border-radius:12px;background:rgba(255,255,255,.03);padding:.6rem .8rem}
            .cp-scanlines{background-image:linear-gradient(rgba(255,255,255,.04) 1px, transparent 1px);background-size:100% 3px}
            .color-swatch{width:18px;height:18px;border-radius:4px;border:1px solid var(--line)}
            /* Lock overlay */
            .lock-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;z-index:1050}
            .lock-card{border:1px solid var(--line);border-radius:14px;background:linear-gradient(180deg,rgba(10,14,24,.98),rgba(10,14,24,.94));padding:16px 18px;width:min(90vw,380px)}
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
                <div className="accent-box d-flex align-items-center gap-2">
                  <span className="badge text-bg-dark">Current Rank</span>
                  <span className="fw-semibold">{settings.profileRank}</span>
                </div>
                <div className="sub mt-1">Rank increases through progress; it can’t be changed here.</div>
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
                <label className="form-label small">Text Contrast Boost</label><br/>
                <div className="form-check form-switch">
                  <input className="form-check-input" type="checkbox"
                    checked={settings.highContrast}
                    onChange={(e)=>update({highContrast:e.target.checked})}
                  />
                  <label className="form-check-label sub">Increase text contrast app-wide</label>
                </div>
              </div>

              <div className="col-md-6">
                <label className="form-label small">Colorblind-Friendly Palette</label><br/>
                <div className="form-check form-switch">
                  <input className="form-check-input" type="checkbox"
                    checked={settings.colorblindPalette}
                    onChange={(e)=>update({colorblindPalette:e.target.checked})}
                  />
                  <label className="form-check-label sub">Adjust cluster hues for higher distinguishability</label>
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

            {/* Palette preview */}
            <div className="accent-box mt-3 d-flex align-items-center gap-2">
              <div className="sub">Cluster swatches:</div>
              {Object.entries(palette).map(([k,v])=>(
                <div key={k} className="d-flex align-items-center gap-1">
                  <span className="color-swatch" title={k} style={{background:v}} />
                  <span className="sub">{k}</span>
                </div>
              ))}
              <div className="ms-auto sub">Preview • {settings.colorblindPalette ? "Colorblind palette" : "Aurora palette"}</div>
            </div>

            {/* High contrast CSS hook */}
            {settings.highContrast && (
              <style>{`
                :root { --text: #EAF2FF; --muted: #C9D7FF; }
                body { color: var(--text); }
              `}</style>
            )}
          </div>

          {/* Units & Region */}
          <div className="card p-4 mt-4">
            <div className="head">Units & Region</div>
            <div className="sub">Control formats used across the app</div>
            <div className="row g-3 mt-2">
              <div className="col-md-4">
                <label className="form-label small">Units</label>
                <div className="d-flex gap-2">
                  {["Imperial","Metric"].map(u=>(
                    <button key={u}
                      className={`btn btn-sm ${settings.units===u?"btn-success":"btn-outline-secondary"}`}
                      onClick={()=>update({units:u})}
                    >{u}</button>
                  ))}
                </div>
              </div>
              <div className="col-md-4">
                <label className="form-label small">Date Format</label>
                <div className="d-flex gap-2">
                  {["MM/DD/YYYY","DD/MM/YYYY"].map(f=>(
                    <button key={f}
                      className={`btn btn-sm ${settings.dateFormat===f?"btn-success":"btn-outline-secondary"}`}
                      onClick={()=>update({dateFormat:f})}
                    >{f}</button>
                  ))}
                </div>
              </div>
              <div className="col-md-4">
                <label className="form-label small">Clock</label>
                <div className="d-flex gap-2">
                  {["12h","24h"].map(c=>(
                    <button key={c}
                      className={`btn btn-sm ${settings.clock===c?"btn-success":"btn-outline-secondary"}`}
                      onClick={()=>update({clock:c})}
                    >{c}</button>
                  ))}
                </div>
              </div>

              <div className="col-md-6">
                <label className="form-label small">Daily Reset Time</label>
                <input
                  type="time"
                  className="form-control bg-black text-light border-secondary"
                  value={settings.resetTime}
                  onChange={(e)=>update({resetTime:e.target.value})}
                />
                <div className="sub mt-1">Changing reset time may affect streak calculations.</div>
              </div>

              <div className="col-md-6">
                <div className="accent-box">
                  <div className="sub">Preview</div>
                  <div className="d-flex align-items-center gap-3">
                    <span className="chip">Date: {previewDate}</span>
                    <span className="chip">Time: {previewTime}</span>
                    <span className="chip">Units: {settings.units}</span>
                  </div>
                </div>
              </div>
            </div>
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

              <div className="col-md-6">
                <label className="form-label small">Board Composition Chips</label><br/>
                <div className="form-check form-switch">
                  <input className="form-check-input" type="checkbox"
                    checked={settings.showCompositionChips}
                    onChange={(e)=>update({showCompositionChips:e.target.checked})}
                  />
                  <label className="form-check-label sub">Show “Blocker ✓ / Foundation ✓” chips</label>
                </div>
              </div>

              {/* Session Builder defaults */}
              <div className="col-12 mt-2">
                <div className="accent-box">
                  <div className="fw-semibold">Session Builder Defaults</div>
                  <div className="row g-3 mt-1">
                    <div className="col-md-3">
                      <div className="form-check form-switch">
                        <input className="form-check-input" type="checkbox"
                          checked={settings.sbAutoStartTimer}
                          onChange={(e)=>update({sbAutoStartTimer:e.target.checked})}
                        />
                        <label className="form-check-label sub">Auto-start timer on open</label>
                      </div>
                    </div>
                    <div className="col-md-3">
                      <label className="form-label small">Default RPE: {settings.sbDefaultRpe}</label>
                      <input className="form-range" min={1} max={10} step={1}
                        value={settings.sbDefaultRpe}
                        onChange={(e)=>update({sbDefaultRpe:Number(e.target.value)})}
                      />
                    </div>
                    <div className="col-md-3">
                      <div className="form-check form-switch">
                        <input className="form-check-input" type="checkbox"
                          checked={settings.sbShowWarmup}
                          onChange={(e)=>update({sbShowWarmup:e.target.checked})}
                        />
                        <label className="form-check-label sub">Show warm-up checkbox</label>
                      </div>
                      <div className="form-check form-switch">
                        <input className="form-check-input" type="checkbox"
                          checked={settings.sbShowCooldown}
                          onChange={(e)=>update({sbShowCooldown:e.target.checked})}
                        />
                        <label className="form-check-label sub">Show cooldown checkbox</label>
                      </div>
                    </div>
                    <div className="col-md-3">
                      <div className="form-check form-switch">
                        <input className="form-check-input" type="checkbox"
                          checked={settings.sbConfirmOnFail}
                          onChange={(e)=>update({sbConfirmOnFail:e.target.checked})}
                        />
                        <label className="form-check-label sub">Confirm before marking “Fail”</label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sound & haptics */}
              <div className="col-12">
                <div className="accent-box">
                  <div className="fw-semibold">Sound & Haptics</div>
                  <div className="row g-3 mt-1">
                    <div className="col-md-6">
                      <div className="form-check form-switch">
                        <input className="form-check-input" type="checkbox"
                          checked={Boolean(settings.soundUi)}
                          onChange={(e)=>update({soundUi:e.target.checked})}
                        />
                        <label className="form-check-label sub">Short UI sounds (accept, level-up)</label>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="form-check form-switch">
                        <input className="form-check-input" type="checkbox"
                          checked={Boolean(settings.haptics)}
                          onChange={(e)=>update({haptics:e.target.checked})}
                        />
                        <label className="form-check-label sub">Haptics on mobile</label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Equipment (simplified) */}
          <div className="card p-4 mt-4">
            <div className="head">Equipment</div>
            <div className="sub">Choose your training style (you can switch anytime)</div>

            <div className="d-flex flex-wrap gap-2 mt-2">
              <button
                className={`btn btn-sm ${settings.modePref==="Calisthenics"?"btn-success":"btn-outline-secondary"}`}
                onClick={()=>update({modePref:"Calisthenics"})}
              >
                Calisthenics
              </button>
              <button
                className={`btn btn-sm ${settings.modePref==="Equipment"?"btn-success":"btn-outline-secondary"}`}
                onClick={()=>update({modePref:"Equipment"})}
              >
                Equipment
              </button>
            </div>

            <div className="accent-box mt-3">
              <div className="sub">Current mode: <strong>{settings.modePref}</strong></div>
              <div className="sub">This will bias challenge suggestions later.</div>
            </div>
          </div>

          {/* Notifications */}
          <div className="card p-4 mt-4">
            <div className="head">Notifications</div>
            <div className="sub">Desktop reminders (local device)</div>

            <div className="d-flex gap-2 mt-2">
              <button className="btn btn-sm btn-outline-secondary" onClick={requestNotifications}>
                {settings.notificationsEnabled ? "Notifications Enabled" : "Enable Desktop Notifications"}
              </button>
            </div>

            <div className="row g-3 mt-2">
              <div className="col-md-4">
                <div className="form-check form-switch">
                  <input className="form-check-input" type="checkbox"
                    checked={settings.notifyReset}
                    onChange={(e)=>update({notifyReset:e.target.checked})}
                    disabled={!settings.notificationsEnabled}
                  />
                  <label className="form-check-label sub">Daily reset</label>
                </div>
              </div>
              <div className="col-md-4">
                <div className="form-check form-switch">
                  <input className="form-check-input" type="checkbox"
                    checked={settings.notifyQuestExpiring}
                    onChange={(e)=>update({notifyQuestExpiring:e.target.checked})}
                    disabled={!settings.notificationsEnabled}
                  />
                  <label className="form-check-label sub">Quest expiring</label>
                </div>
              </div>
              <div className="col-md-4">
                <div className="form-check form-switch">
                  <input className="form-check-input" type="checkbox"
                    checked={settings.notifyLevelUp}
                    onChange={(e)=>update({notifyLevelUp:e.target.checked})}
                    disabled={!settings.notificationsEnabled}
                  />
                  <label className="form-check-label sub">Level-up</label>
                </div>
              </div>
            </div>

            <div className="sub mt-2">Daily reset at {settings.resetTime} (local).</div>
          </div>

          {/* Accessibility */}
          <div className="card p-4 mt-4">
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

          {/* Privacy */}
          <div className="card p-4 mt-4">
            <div className="head">Privacy Lock (local)</div>
            <div className="sub">Set a 4-digit PIN to lock Ascend on this device</div>

            {!settings.privacyPinEnabled ? (
              <PinSetup onSet={(p1,p2)=>setPin(p1,p2)} />
            ) : (
              <div className="row g-3 mt-2">
                <div className="col-md-6">
                  <div className="form-check form-switch">
                    <input className="form-check-input" type="checkbox"
                      checked={settings.privacyLockOnLaunch}
                      onChange={(e)=>update({privacyLockOnLaunch:e.target.checked})}
                    />
                    <label className="form-check-label sub">Lock on launch</label>
                  </div>
                </div>
                <div className="col-md-6 d-flex gap-2 justify-content-md-end">
                  <button className="btn btn-sm btn-outline-secondary" onClick={()=>setLocked(true)}>Lock now</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={clearPin}>Disable Lock</button>
                </div>
              </div>
            )}

            {/* Lock overlay */}
            {locked && settings.privacyPinEnabled && (
              <div className="lock-backdrop">
                <div className="lock-card">
                  <div className="head">Enter PIN</div>
                  <div className="sub">Unlock Ascend on this device</div>
                  <input
                    className="form-control bg-black text-light border-secondary mt-2"
                    placeholder="••••"
                    value={pinInput}
                    onChange={(e)=>setPinInput(e.target.value.replace(/\D/g,"").slice(0,4))}
                    maxLength={4}
                    type="password"
                    inputMode="numeric"
                  />
                  <div className="d-flex gap-2 mt-3">
                    <button className="btn btn-success" onClick={tryUnlock}>Unlock</button>
                    <button className="btn btn-outline-secondary" onClick={()=>{setLocked(false); setPinInput("");}}>Cancel</button>
                  </div>
                  <div className="sub mt-2">PIN is stored locally on this browser.</div>
                </div>
              </div>
            )}
          </div>

          {/* Data & Device */}
          <div className="card p-4 mt-4">
            <div className="head">Data & Device</div>
            <div className="sub">Control what’s stored on this device</div>

            <div className="row g-3 mt-2">
              <div className="col-md-6">
                <div className="form-check form-switch">
                  <input className="form-check-input" type="checkbox"
                    checked={settings.persistLocal}
                    onChange={(e)=>update({persistLocal:e.target.checked})}
                  />
                  <label className="form-check-label">Persist settings on this device</label>
                </div>
                <div className="sub">Saves to localStorage</div>
              </div>

              <div className="col-md-6 d-flex flex-wrap gap-2 align-items-center justify-content-md-end">
                <button className="btn btn-sm btn-outline-danger" onClick={resetSettings}>Reset to Defaults</button>
              </div>
            </div>
          </div>

          {toast && <div className="toast position-fixed end-0 bottom-0 m-3 bg-dark text-light border rounded px-3 py-2" style={{zIndex:1060,borderColor:"var(--line)"}}>{toast}</div>}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Pin setup subcomponent ---------------- */
function PinSetup({ onSet }){
  const [p1,setP1]=useState("");
  const [p2,setP2]=useState("");
  return (
    <div className="row g-3 mt-2">
      <div className="col-md-4">
        <label className="form-label small">New PIN (4 digits)</label>
        <input
          className="form-control bg-black text-light border-secondary"
          placeholder="••••"
          value={p1}
          onChange={(e)=>setP1(e.target.value.replace(/\D/g,"").slice(0,4))}
          maxLength={4}
          type="password"
          inputMode="numeric"
        />
      </div>
      <div className="col-md-4">
        <label className="form-label small">Confirm PIN</label>
        <input
          className="form-control bg-black text-light border-secondary"
          placeholder="••••"
          value={p2}
          onChange={(e)=>setP2(e.target.value.replace(/\D/g,"").slice(0,4))}
          maxLength={4}
          type="password"
          inputMode="numeric"
        />
      </div>
      <div className="col-md-4 d-flex align-items-end">
        <button className="btn btn-success" onClick={()=>onSet(p1,p2)} disabled={p1.length<4 || p2.length<4}>Set PIN</button>
      </div>
    </div>
  );
}
