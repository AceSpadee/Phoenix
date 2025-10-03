// SpiritChallenges.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

/** Spirit Challenges (placeholder build)
 *  1) Spirit Cluster Status (lock trackers)
 *  2) Roadblocks (locked sections excluded; 3-pack)
 *  3) Quest Board (chips, est. time, accept/pin/reroll)
 *  4) Active Quests
 *  5) All Sections (sort; locked at bottom; Spec above Capstone)
 */

/* ----------------------------- */
/* Palette & helpers             */
/* ----------------------------- */
const CLUSTER_COLORS = { Spirit: "#FF6EA8" };
const rgba=(hex,a)=>{const c=hex.replace("#","");const n=parseInt(c.length===3?c.split("").map(x=>x+x).join(""):c,16);const r=(n>>16)&255,g=(n>>8)&255,b=n&255;return `rgba(${r},${g},${b},${a})`;};
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const randInt=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const msToMidnight=()=>{const n=new Date(),t=new Date(n);t.setDate(t.getDate()+1);t.setHours(0,0,0,0);return t-n;};
const pad2 = (n)=>String(n).padStart(2,"0");

/* ----------------------------- */
/* Difficulty tiers              */
/* ----------------------------- */
const DIFFICULTY = [
  { key:"Beginner",min:1 },{ key:"Novice",min:2 },{ key:"Intermediate",min:3 },
  { key:"Advanced",min:4 },{ key:"Athlete",min:5 },{ key:"Pro",min:6 },
  { key:"Elite",min:7 },{ key:"Master",min:8 },{ key:"Transcendent",min:9 },
];
const diffForLevel = lvl => DIFFICULTY.reduce((acc,t)=>lvl>=t.min?t.key:acc,"Beginner");

/* ----------------------------- */
/* Spirit sections & locks       */
/* ----------------------------- */
/** Order (placeholders):
 *  - Specialized Skills = 2nd to last
 *  - Integrated Mastery / Capstone = last
 */
const SPIRIT_SECTIONS = [
  "Breathwork & Energy",
  "Meditation & Presence",
  "Emotional Awareness",
  "Resilience & Grit",
  "Values & Purpose",
  "Compassion & Connection",
  "Rituals & Discipline",
  "Specialized Skills",                 // locked at cluster ≥3
  "Integrated Mastery / Capstone"       // locked at cluster ≥5
];

/** Locks (thresholds):
 *  - Specialized Skills: require foundation cluster min ≥ 3
 *  - Integrated Mastery / Capstone: require foundation cluster min ≥ 5
 */
const LOCKS = {
  "Specialized Skills": { clusterMinRequired: 3 },
  "Integrated Mastery / Capstone": { clusterMinRequired: 5 },
};
const isLocked = (name, foundationMin) => {
  const rule = LOCKS[name];
  if (!rule) return { locked:false, need:0 };
  return { locked: foundationMin < rule.clusterMinRequired, need: rule.clusterMinRequired };
};

/* ----------------------------- */
/* Task pools & XP reward        */
/* ----------------------------- */
const TASK_POOL = {
  "Breathwork & Energy": {
    cal:["Box Breathing 4-4-4-4 (8m)","Cyclic Sighs (5m)","Coherent Breathing (10m)"],
    eqp:["HRV Biofeedback 10m","Breath Pacer App 8m","Wearable Breath Drill 6m"]
  },
  "Meditation & Presence": {
    cal:["Mindfulness Sit 10m","Open Monitoring 8m","Body Scan 10m"],
    eqp:["Guided Session (App) 10m","Binaural Focus 8m","EEG Headhat Session 12m"]
  },
  "Emotional Awareness": {
    cal:["Name-It-To-Tame-It (5 notes)","RAIN practice 1x","Cognitive Defusion 10m"],
    eqp:["Mood Log App (5 entries)","HRV Coherence 8m","Guided Reflection 8m"]
  },
  "Resilience & Grit": {
    cal:["Stress Inoculation plan 1x","Reframing reps (5)","Micro-challenge (1)"],
    eqp:["Cold exposure timer 3–5m","Biofeedback tolerance 8m","Resilience App drill 10m"]
  },
  "Values & Purpose": {
    cal:["Clarify top 3 values","Purpose journaling 10m","Values alignment check 1x"],
    eqp:["Values card sort (app)","Vision board refresh 10m","Goals map edit 10m"]
  },
  "Compassion & Connection": {
    cal:["Loving-Kindness 8m","Gratitude list (5)","Reach out (1 person)"],
    eqp:["Guided compassion 8m","Gratitude app 5 entries","Voice note of thanks"]
  },
  "Rituals & Discipline": {
    cal:["AM/PM ritual pass","Habit tether (design 1)","Cue-Routine-Reward note (1)"],
    eqp:["Habit app config 10m","Reminders & anchors set","Streak review (10m)"]
  },
  "Specialized Skills": {
    cal:["Stoic reflection 10m","Shadow work prompt 1x","Perspective-taking 5 notes"],
    eqp:["Biofeedback protocol 12m","Guided visualization 10m","Coach drill 1x"]
  },
  "Integrated Mastery / Capstone": {
    cal:["Cross-cluster challenge plan 1x","Teach a technique 10m"],
    eqp:["Mixed modality session 20m","Capstone sprint 1x"]
  },
};
const XP_REWARD = { Beginner:8, Novice:10, Intermediate:12, Advanced:14, Athlete:16, Pro:18, Elite:20, Master:22, Transcendent:24 };

/* ----------------------------- */
/* Time estimates + warmups      */
/* ----------------------------- */
const estimateTimeRange = (difficulty, unit, qty) => {
  if (unit === "min") {
    const min = Math.max(5, qty);
    const add = difficulty==="Beginner"?3 : difficulty==="Novice"?4 : 5;
    return { min, max: min + add };
  }
  const map = {
    Beginner:[8,12], Novice:[9,13], Intermediate:[10,15], Advanced:[12,18],
    Athlete:[14,20], Pro:[16,22], Elite:[18,25], Master:[20,28], Transcendent:[22,32]
  };
  const [min,max] = map[difficulty] || [10,15];
  return { min, max };
};
const WARMUPS = {
  "Breathwork & Energy": "2 min nasal breathing + posture check",
  "Meditation & Presence": "60s settle + 3 mindful breaths",
  "Emotional Awareness": "Name current emotion, rate 1–10",
  "Resilience & Grit": "Clarify discomfort window + intent",
  "Values & Purpose": "Read values list; choose 1 to serve today",
  "Compassion & Connection": "Recall someone; set intention",
  "Rituals & Discipline": "Review trigger + environment tweak",
  "Specialized Skills": "Tool ready + 1 practice cycle",
  "Integrated Mastery / Capstone": "Outline desired state + 2 steps",
};
const formatTime = (sec)=>`${Math.floor(sec/60)}:${pad2(sec%60)}`;

/* ----------------------------- */
/* Component                     */
/* ----------------------------- */
export default function SpiritChallengesTest1(){
  const [theme] = useState("theme-aurora"); // or "theme-cyberpunk"
  const user = { name:"Your Name", rank:"Initiate", level:1 };

  // seed sections
  const [sections, setSections] = useState(()=>SPIRIT_SECTIONS.map(n=>({ name:n, level:1, xp: n==="Integrated Mastery / Capstone" ? 2 : randInt(4,36) })));
  const clusterColor = CLUSTER_COLORS.Spirit;

  /* -------- Foundation vs unlocked logic -------- */
  const foundationSections = useMemo(()=>sections.filter(s => !LOCKS[s.name]), [sections]);
  const foundationMin = useMemo(()=>Math.min(...foundationSections.map(s=>s.level)), [foundationSections]);

  const unlockedSections = useMemo(()=>sections.filter(s => !isLocked(s.name, foundationMin).locked), [sections, foundationMin]);

  // Cluster min/avg over UNLOCKED sections
  const clusterMin = useMemo(()=>Math.min(...unlockedSections.map(s=>s.level)), [unlockedSections]);
  const clusterAvg  = useMemo(()=>Math.round(unlockedSections.reduce((a,s)=>a+s.xp,0)/unlockedSections.length), [unlockedSections]);

  // Spins / Pinned / Active
  const [spinsLeft,setSpinsLeft]=useState(2);
  const [pinned,setPinned]=useState(new Set());
  const [active,setActive]=useState([]);
  const [toast,setToast]=useState(null);
  const showToast=t=>{setToast(t);setTimeout(()=>setToast(null),1600);};

  // Reset timer
  const [resetIn,setResetIn]=useState("");
  useEffect(()=>{ const tick=()=>{const ms=msToMidnight();const h=Math.floor(ms/3600000),m=Math.floor((ms%3600000)/60000);setResetIn(`${h}h ${m}m`)}; tick(); const id=setInterval(tick,60000); return ()=>clearInterval(id); },[]);

  // Helpers
  const weakestFirst = (src)=>[...src].sort((a,b)=>(a.level-b.level)||(a.xp-b.xp));
  const pickTask=(section,mode="cal")=>{const p=TASK_POOL[section]||{cal:["Practice"],eqp:["Practice"]}; const arr=mode==="eqp"?p.eqp:p.cal; return arr[randInt(0,arr.length-1)];};

  const makeQuest=(section,mode="cal")=>{
    const s=sections.find(x=>x.name===section)||{level:1,xp:0}; const lvl=s.level; const diff=diffForLevel(lvl);
    const task=pickTask(section,mode);
    const qty=lvl<=2?randInt(6,10):lvl<=4?randInt(8,14):randInt(10,18);
    // Spirit is mostly time-based
    const timeSections = new Set(["Breathwork & Energy","Meditation & Presence","Emotional Awareness","Resilience & Grit","Values & Purpose","Compassion & Connection","Rituals & Discipline","Integrated Mastery / Capstone"]);
    const unit = timeSections.has(section) ? "min" : "reps";
    const reward=XP_REWARD[diff]||10;
    const isBlocker = unlockedSections.some(u=>u.name===section && u.level===clusterMin);
    const why = isBlocker
      ? `Blocks Spirit gate: ${section} at Lv ${s.level} (${s.xp}/100 XP).`
      : `Below peers: ${section} trails average XP (${s.xp}/100).`;
    const tr = estimateTimeRange(diff, unit, qty);
    return {
      id:"Q"+Math.random().toString(36).slice(2,8),
      cluster:"Spirit", section, title:task, detail:`${qty} ${unit}`,
      difficulty:diff, reward, mode, why, createdAt:Date.now(),
      source: isBlocker ? "blocker" : "weakest",
      est: tr // {min,max} in minutes
    };
  };

  /* -------- Board composition helpers -------- */
  const computeBlockers = useMemo(()=>{
    const list = unlockedSections.filter(s=>s.level===clusterMin).sort((a,b)=>a.xp-b.xp);
    return list;
  },[unlockedSections, clusterMin]);

  const ensureComposition = (list) => {
    const used = new Set(list.map(q=>q.section));
    const blockers = computeBlockers.map(s=>s.name);
    const hasBlocker = list.some(q => blockers.includes(q.section));
    const hasFound  = list.some(q => !blockers.includes(q.section));
    let out = [...list];

    if (!hasBlocker && blockers.length){
      const b = computeBlockers.find(s=>!used.has(s.name)) || computeBlockers[0];
      const q = makeQuest(b.name);
      const idx = out.findIndex(qi => !blockers.includes(qi.section));
      if (idx >= 0) out[idx] = q; else out.push(q);
      used.add(q.section);
    }

    if (!hasFound){
      const pool = weakestFirst(unlockedSections).filter(s=>!blockers.includes(s.name));
      if (pool.length){
        const f = pool.find(s=>!used.has(s.name)) || pool[0];
        const q = makeQuest(f.name);
        const idx = out.findIndex(qi => blockers.includes(qi.section));
        if (idx >= 0) out[idx] = q; else out.push(q);
        used.add(q.section);
      }
    }
    // keep max 4 unique sections
    const uniq = [];
    const seen = new Set();
    for (const q of out){
      if (uniq.length>=4) break;
      if (seen.has(q.section)) continue;
      uniq.push(q); seen.add(q.section);
    }
    return uniq;
  };

  const seedBoard = () => {
    const base = [];
    for(const s of weakestFirst(unlockedSections)){
      if (base.length===4) break;
      if (!base.find(q=>q.section===s.name)) base.push(makeQuest(s.name));
    }
    return ensureComposition(base);
  };

  const [board,setBoard]=useState(()=>seedBoard());
  const refillBoard=()=>setBoard(seedBoard());

  const replaceOne=(id)=>{
    const i=board.findIndex(q=>q.id===id); if(i<0)return;
    const used=new Set(board.map(q=>q.section));
    const blockers = computeBlockers.map(s=>s.name);
    const needsBlocker = !board.some(q => blockers.includes(q.section));
    const poolFound = weakestFirst(unlockedSections).map(s=>s.name).filter(n=>!blockers.includes(n));
    const poolBlock = blockers;

    let nextName =
      (needsBlocker && poolBlock.find(n=>!used.has(n))) ||
      (poolFound.find(n=>!used.has(n))) ||
      (weakestFirst(unlockedSections).map(s=>s.name).find(n=>!used.has(n))) ||
      board[i].section;

    const next=makeQuest(nextName);
    const copy=[...board]; copy[i]=next;
    setBoard(ensureComposition(copy));
  };

  // Actions
  const [builderOpen, setBuilderOpen] = useState(false);
  const [builderQuest, setBuilderQuest] = useState(null);

  const acceptQuest=q=>{ 
    const lock=isLocked(q.section, foundationMin);
    if(lock.locked) return;
    setActive(p=>[{...q,progress:0},...p]);
    replaceOne(q.id);
    showToast(`Quest accepted: ${q.section} • ${q.title}`);
    // Session builder
    setBuilderQuest(q);
    setRpe(6);
    setChecks({warm:false, main:false, cool:false});
    setTimer(0); setTimerRunning(false);
    setBuilderOpen(true);
  };

  const pinQuest=q=>{ 
    const lock=isLocked(q.section, foundationMin);
    if(lock.locked) return;
    const s=new Set(pinned); s.has(q.id)?s.delete(q.id):s.add(q.id); setPinned(s); 
  };
  const rerollOne=q=>{ if(spinsLeft<=0)return; setSpinsLeft(x=>x-1); replaceOne(q.id); };
  const rerollAll=()=>{ if(spinsLeft<=0)return; setSpinsLeft(x=>x-1); refillBoard(); };
  const abandonActive=id=>setActive(p=>p.filter(x=>x.id!==id));
  const finishQuest=id=>{
    const q=active.find(x=>x.id===id);
    setActive(p=>p.filter(x=>x.id!==id));
    if(!q) return;
    grantXP(q.section, q.reward);
  };
  const grantXP=(sectionName, amount)=>{
    setSections(prev=>{
      const next=prev.map(s=>({...s}));
      const t=next.find(s=>s.name===sectionName);
      if(!t) return prev;
      t.xp=clamp(t.xp+amount,0,100);
      let lvlUp=false;
      if(t.xp>=100){t.xp=0;t.level=clamp(t.level+1,1,99);lvlUp=true;}
      if(lvlUp) showToast(`⬆️ ${sectionName} reached Lv ${t.level}`);
      // Gate toast heuristic
      const fMinAfter = Math.min(...next.filter(s=>!LOCKS[s.name]).map(s=>s.level));
      const unlockedAfter = next.filter(s=>!isLocked(s.name, fMinAfter).locked);
      const newClusterMin = Math.min(...unlockedAfter.map(s=>s.level));
      if (newClusterMin > clusterMin) showToast(`🎉 Spirit gate opened: Cluster Lv ${newClusterMin}`);
      return next;
    });
  };

  /* -------- Roadblocks exclude locked -------- */
  const roadblocks=useMemo(()=>{
    const blocks = unlockedSections
      .filter(s=>s.level===clusterMin)
      .sort((a,b)=>a.xp-b.xp);
    return { clusterMin, blocks };
  },[unlockedSections, clusterMin]);

  const [rbShowAll,setRbShowAll]=useState(false);
  const rbList=rbShowAll?roadblocks.blocks:roadblocks.blocks.slice(0,3);

  // Generate 3-pack from top blockers
  const genThreePack = ()=>{
    if (!roadblocks.blocks.length){ showToast("No blockers to target."); return; }
    setBoard(prev=>{
      let copy = [...prev];
      const top = roadblocks.blocks.slice(0,3);
      top.forEach((b, idx)=>{
        const q = makeQuest(b.name);
        if (idx < copy.length) copy[idx] = q; else copy.push(q);
      });
      showToast("Added 3 blocker quests to board");
      return ensureComposition(copy);
    });
  };

  // Manual section picks
  const questFromSection=(name)=>{
    const lock=isLocked(name, foundationMin);
    if(lock.locked){ showToast(`🔒 ${name} requires cluster Lv ${lock.need}`); return; }
    const q=makeQuest(name);
    setBoard(prev=>{
      const copy=[...prev]; 
      const i=copy.findIndex(x=>x.section===name); 
      if(i>=0) copy[i]=q; else copy[0]=q; 
      return ensureComposition(copy); 
    });
    showToast(`Quest added to board for ${name}`);
  };
  const quickAcceptSection=(name)=>{
    const lock=isLocked(name, foundationMin);
    if(lock.locked){ showToast(`🔒 ${name} requires cluster Lv ${lock.need}`); return; }
    const q=makeQuest(name);
    setActive(prev=>[{...q,progress:0},...prev]);
    showToast(`Quest accepted: ${name} • ${q.title}`);
    setBuilderQuest(q);
    setRpe(6);
    setChecks({warm:false, main:false, cool:false});
    setTimer(0); setTimerRunning(false);
    setBuilderOpen(true);
  };

  // chips
  const activeCount=active.length, pinnedCount=pinned.size, unlockedCount=unlockedSections.length;

  // UI micro requirement line
  const blockersSorted = useMemo(()=>roadblocks.blocks, [roadblocks]);
  const gateRequirement = useMemo(()=>{
    const need = clusterMin + 1;
    const names = blockersSorted.map(b=>b.name);
    if (!names.length) return `Next gate → push any unlocked section to Lv ${need}`;
    if (names.length===1) return `Next gate → raise ${names[0]} to Lv ${need}`;
    const shown = names.slice(0,2).join(" & ");
    const tail = names.length>2 ? ` +${names.length-2} more` : "";
    return `Next gate → raise ${shown}${tail} to Lv ${need}`;
  },[clusterMin, blockersSorted]);

  // All Sections sort controls + locked-at-bottom + Spec above Capstone
  const [sortBy, setSortBy] = useState("Weakest"); // Weakest | A–Z | Highest XP
  const orderSpecialAboveCapstone = (list) => {
    const iSpec = list.findIndex(s => s.name === "Specialized Skills");
    const iCap  = list.findIndex(s => s.name === "Integrated Mastery / Capstone");
    if (iSpec !== -1 && iCap !== -1 && iSpec > iCap) {
      const [spec] = list.splice(iSpec, 1);
      list.splice(iCap, 0, spec);
    }
    return list;
  };
  const displaySections = useMemo(() => {
    let arr = [...sections];
    if (sortBy === "A–Z")      arr.sort((a, b) => a.name.localeCompare(b.name));
    else if (sortBy === "Highest XP") arr.sort((a, b) => (b.xp - a.xp) || (b.level - a.level));
    else                       arr.sort((a, b) => (a.level - b.level) || (a.xp - b.xp)); // Weakest

    const unlocked = [], locked = [];
    for (const s of arr) {
      const { locked: isL } = isLocked(s.name, foundationMin);
      (isL ? locked : unlocked).push(s);
    }
    orderSpecialAboveCapstone(unlocked);
    orderSpecialAboveCapstone(locked);
    return [...unlocked, ...locked];
  }, [sections, sortBy, foundationMin]);

  // Session builder state
  const [timer, setTimer] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  useEffect(()=>{ if(!timerRunning) return; const id=setInterval(()=>setTimer(t=>t+1),1000); return ()=>clearInterval(id); },[timerRunning]);
  const [rpe, setRpe] = useState(6);
  const [checks, setChecks] = useState({ warm:false, main:false, cool:false });

  // scroll ref (board)
  const boardRef = useRef(null);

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
                <span className="badge text-bg-dark">{`Lv ${user.level}`}</span>
                <span className="badge text-bg-dark">{`Rank: ${user.rank}`}</span>
                <span className="text-secondary small">{`Adventurer: ${user.name}`}</span>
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
            .qp .q-card{position:relative;border:1px solid var(--line);border-radius:12px;background:rgba(255,255,255,.03)}
            .qp .q-card.locked{opacity:.75}
            .qp .lock-badge{position:absolute;top:10px;right:10px;border:1px solid var(--line);border-radius:999px;padding:.12rem .5rem;background:rgba(0,0,0,.4);font-size:.78rem}
            .qp .section-row{border:1px solid var(--line);border-radius:10px;padding:.4rem .6rem}
            .qp .toast{position:fixed;right:16px;bottom:16px;background:rgba(0,0,0,.7);color:#fff;border:1px solid rgba(255,255,255,.2);border-radius:10px;padding:.6rem .8rem;z-index:50}
            .cluster-head{border:1px solid var(--line);border-radius:10px;padding:.45rem .6rem;background:${rgba(CLUSTER_COLORS.Spirit,.06)}}
            .lock-row{border:1px dashed var(--line);border-radius:10px;padding:.4rem .6rem;background:rgba(255,255,255,.02)}
            .top-border{border-top:2px solid ${rgba(CLUSTER_COLORS.Spirit,.4)}}

            /* Session builder sheet */
            .sheet-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.45);opacity:0;pointer-events:none;transition:opacity .2s ease;z-index:1040}
            .sheet-backdrop.show{opacity:1;pointer-events:auto}
            .sheet{position:fixed;left:0;right:0;bottom:0;max-height:80vh;background:linear-gradient(180deg,rgba(10,14,24,.98),rgba(10,14,24,.94));border-top:1px solid var(--line);box-shadow:0 -20px 60px rgba(0,0,0,.35);transform:translateY(100%);transition:transform .22s ease;z-index:1050}
            .sheet.open{transform:translateY(0)}
            .sheet .handle{width:46px;height:4px;border-radius:999px;background:rgba(255,255,255,.18);margin:8px auto}
            .sheet .body{padding:12px 18px 18px}
            .rpe{accent-color:${CLUSTER_COLORS.Spirit}}
            @media (prefers-reduced-motion: reduce){
              .sheet{transition:none}
            }
          `}</style>

          {/* 1) SPIRIT CLUSTER STATUS (TOP) */}
          <div className="card p-4 top-border">
            <div className="cluster-head">
              <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                <div className="d-flex align-items-center gap-2">
                  <span style={{fontSize:18}}>✨</span>
                  <div>
                    <div className="head">Spirit Cluster Status</div>
                    <div className="sub">Cluster min (unlocked): Lv {clusterMin}</div>
                  </div>
                </div>
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <span className="chip">Active: {activeCount}</span>
                  <span className="chip">Pinned: {pinnedCount}</span>
                  <span className="chip">Unlocked: {unlockedCount}</span>
                  <span className="chip">Spins: {spinsLeft}</span>
                  <span className="chip">Reset in {resetIn}</span>
                </div>
              </div>
            </div>

            <div className="mt-3">
              <div className="bar"><div style={{width:`${clusterAvg}%`,background:clusterColor}}/></div>
              <div className="d-flex justify-content-between">
                <span className="sub">Avg XP across unlocked sections</span>
                <span className="sub">{clusterAvg}/100</span>
              </div>
              <div className="sub mt-1">{gateRequirement}</div>
            </div>

            {/* Lock trackers */}
            <div className="d-grid gap-2 mt-3">
              {[
                {name:"Specialized Skills", need:LOCKS["Specialized Skills"].clusterMinRequired},
                {name:"Integrated Mastery / Capstone", need:LOCKS["Integrated Mastery / Capstone"].clusterMinRequired},
              ].map(({name,need})=>{
                const pct = clamp(Math.round((foundationMin/need)*100), 0, 100);
                const unlocked = foundationMin >= need;
                return (
                  <div className="lock-row d-flex align-items-center justify-content-between" key={name}>
                    <div className="d-flex align-items-center gap-2">
                      <span className="pill" style={{borderColor:rgba(clusterColor,.5),color:clusterColor,background:rgba(clusterColor,.08)}}>Spirit</span>
                      <div className="fw-semibold">{name}</div>
                      <span className="chip">{unlocked ? "Unlocked" : `🔒 Unlock at Lv ${need}`}</span>
                    </div>
                    <div className="d-flex align-items-center gap-3" style={{minWidth:320}}>
                      <div className="bar" style={{width:180}}><div style={{width:`${pct}%`,background:clusterColor}}/></div>
                      <span className="sub" style={{width:110,textAlign:"right"}}>{unlocked ? "Ready" : `You’re Lv ${foundationMin}`}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2) ROADBLOCKS (locked excluded) */}
          <div className="card p-4 mt-4 top-border">
            <div className="d-flex justify-content-between align-items-center">
              <div className="head">Roadblocks (Spirit)</div>
              <div className="d-flex align-items-center gap-2">
                <span className="chip">Cluster min: Lv {roadblocks.clusterMin}</span>
                <button className="btn btn-sm btn-outline-secondary btn-ghost" onClick={genThreePack} disabled={!roadblocks.blocks.length}>
                  Generate 3-pack
                </button>
                {roadblocks.blocks.length>3 && (
                  <button className="btn btn-sm btn-outline-secondary btn-ghost" onClick={()=>setRbShowAll(v=>!v)}>
                    {rbShowAll?"Top 3":"Show all"}
                  </button>
                )}
              </div>
            </div>
            <div className="row g-3 mt-2">
              {rbList.map(b=>(
                <div className="col-12" key={b.name}>
                  <div className="section-row d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center gap-2">
                      <span className="pill" style={{borderColor:rgba(clusterColor,.5),color:clusterColor,background:rgba(clusterColor,.08)}}>Spirit</span>
                      <div className="fw-semibold">{b.name}</div>
                      <span className="chip">Lv {b.level}</span>
                    </div>
                    <div className="d-flex align-items-center gap-3" style={{minWidth:320}}>
                      <div className="bar" style={{width:180}}><div style={{width:`${b.xp}%`,background:clusterColor}}/></div>
                      <span className="sub" style={{width:70,textAlign:"right"}}>{b.xp}/100</span>
                      <button className="btn btn-sm btn-outline-secondary" onClick={()=>{ genThreePack(); }}>
                        Target pack
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {!rbList.length && <div className="col-12"><div className="sub">No blockers in unlocked sections. Progress any unlocked stat to advance.</div></div>}
            </div>
          </div>

          {/* 3) QUEST BOARD */}
          <div className="card p-4 mt-4 top-border" ref={boardRef}>
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
              <div>
                <div className="head">Quest Board — Spirit</div>
                <div className="sub">Prove your worth. Strengthen <strong>Spirit</strong>.</div>
              </div>
              {/* Composition chips */}
              <div className="d-flex align-items-center gap-2 flex-wrap ms-auto">
                {(() => {
                  const blockers = computeBlockers.map(b=>b.name);
                  const hasBlocker = board.some(q => blockers.includes(q.section));
                  const hasFound  = board.some(q => !blockers.includes(q.section));
                  return (
                    <>
                      <span className="chip" style={{borderColor: hasBlocker ? "var(--line)" : "#AD8B00", color: hasBlocker ? "var(--muted)" : "#FFC107"}}>
                        {hasBlocker ? "Blocker ✓" : "Blocker ⚠︎"}
                      </span>
                      <span className="chip" style={{borderColor: hasFound ? "var(--line)" : "#AD8B00", color: hasFound ? "var(--muted)" : "#FFC107"}}>
                        {hasFound ? "Foundation ✓" : "Foundation ⚠︎"}
                      </span>
                      <span className="chip">Active: {activeCount}</span>
                      <span className="chip">Pinned: {pinnedCount}</span>
                      <span className="chip">Unlocked: {unlockedCount}</span>
                      <span className="chip">Gate min: <strong>Lv {clusterMin}</strong></span>
                      <span className="chip">Spins: {spinsLeft}</span>
                      <button className="btn btn-sm btn-outline-secondary btn-ghost" onClick={rerollAll} disabled={spinsLeft<=0}>Reroll all</button>
                    </>
                  );
                })()}
              </div>
            </div>

            <div className="row g-3 mt-3">
              {board.map(q=>{
                const lock = isLocked(q.section, foundationMin);
                return (
                  <div className="col-12" key={q.id}>
                    <div className={`q-card p-3 ${lock.locked ? "locked" : ""}`}>
                      {lock.locked && <span className="lock-badge">🔒 Requires Lv {lock.need}</span>}

                      <div className="d-flex justify-content-between align-items-start">
                        <div className="d-flex align-items-center gap-2">
                          <span className="pill" style={{borderColor:rgba(clusterColor,.5),color:clusterColor,background:rgba(clusterColor,.08)}}>Spirit</span>
                          <div className="head">{q.section}</div>
                          {q.source==="blocker" && <span className="chip">Blocker</span>}
                        </div>
                        <div className="d-flex align-items-center gap-2">
                          <span className="pill">{q.difficulty}</span>
                          <span className="pill">~{q.est.min}–{q.est.max}m</span>
                          <span className="pill">+{q.reward} XP</span>
                        </div>
                      </div>

                      <div className="mt-1 d-flex align-items-center gap-2">
                        <div className="fw-semibold">{q.title}</div>
                        <div className="sub">• {q.detail}</div>
                      </div>

                      <div className="sub mt-1">Why this quest: {q.why}</div>

                      <div className="d-flex align-items-center justify-content-between mt-2">
                        <div className="d-flex gap-2">
                          <button className="btn btn-sm btn-success" onClick={()=>acceptQuest(q)} disabled={lock.locked}>Accept</button>
                          <button
                            className={`btn btn-sm btn-outline-secondary ${pinned.has(q.id)?"active":""}`}
                            onClick={()=>pinQuest(q)}
                            disabled={lock.locked}
                            title={lock.locked?`Locked until cluster Lv ${lock.need}`:"Pin for quick access"}
                          >
                            {pinned.has(q.id) ? "Unpin" : "Pin"}
                          </button>
                        </div>
                        <button className="btn btn-sm btn-outline-secondary" onClick={()=>rerollOne(q)} disabled={spinsLeft<=0}>Reroll</button>
                      </div>
                    </div>
                  </div>
                );
              })}
              {!board.length && (
                <div className="col-12">
                  <div className="q-card p-3">
                    <div className="sub">No suggested quests. Try rerolling or generate a quest from the sections list below.</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 4) ACTIVE QUESTS */}
          <div className="card p-4 mt-4 top-border">
            <div className="d-flex justify-content-between align-items-center">
              <div className="head">Active Quests</div>
              <div className="sub">{active.length?`${active.length} active`:"No active quests"}</div>
            </div>
            <div className="row g-3 mt-2">
              {active.map(q=>{
                const s=sections.find(x=>x.name===q.section); const pct=s?s.xp:0;
                return (
                  <div className="col-12" key={q.id}>
                    <div className="q-card p-3">
                      <div className="d-flex justify-content-between align-items-start">
                        <div className="d-flex align-items-center gap-2">
                          <span className="pill" style={{borderColor:rgba(clusterColor,.5),color:clusterColor,background:rgba(clusterColor,.08)}}>Spirit</span>
                          <div className="head">{q.section}</div>
                        </div>
                        <div className="d-flex align-items-center gap-2">
                          <span className="pill">{q.difficulty}</span>
                          <span className="pill">~{q.est?.min ?? 8}–{q.est?.max ?? 14}m</span>
                          <span className="pill">+{q.reward} XP</span>
                        </div>
                      </div>
                      <div className="mt-1 d-flex align-items-center gap-2">
                        <div className="fw-semibold">{q.title}</div>
                        <div className="sub">• {q.detail}</div>
                      </div>
                      <div className="mt-2">
                        <div className="bar"><div style={{width:`${pct}%`,background:clusterColor}}/></div>
                        <div className="d-flex justify-content-between">
                          <span className="sub">Section XP: {pct}/100</span>
                          <span className="sub">{s?.level?`Lv ${s.level}`:""}</span>
                        </div>
                      </div>
                      <div className="d-flex align-items-center gap-2 mt-2">
                        <button className="btn btn-sm btn-success" onClick={()=>finishQuest(q.id)}>Finish</button>
                        <button className="btn btn-sm btn-outline-secondary" onClick={()=>abandonActive(q.id)}>Abandon</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 5) ALL SECTIONS */}
          <div className="card p-4 mt-4 top-border">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <div className="head">All Sections</div>
                <div className="sub">Pick any stat to work — even if it’s not recommended</div>
              </div>
              <div className="d-flex gap-2">
                {["Weakest","A–Z","Highest XP"].map(opt=>(
                  <button
                    key={opt}
                    className={`btn btn-sm ${sortBy===opt? "btn-success":"btn-outline-secondary"}`}
                    onClick={()=>setSortBy(opt)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div className="d-grid gap-2 mt-3">
              {displaySections.map(s=>{
                const lock = isLocked(s.name, foundationMin);
                return (
                  <div className="section-row d-flex align-items-center justify-content-between" key={s.name} style={lock.locked?{opacity:.8}:{}}>
                    <div className="d-flex align-items-center gap-2">
                      <span className="pill" style={{borderColor:rgba(clusterColor,.5),color:clusterColor,background:rgba(clusterColor,.08)}}>Spirit</span>
                      <div className="fw-semibold">{s.name}</div>
                      <span className="chip">Lv {s.level}</span>
                      {lock.locked && <span className="chip" title={`Requires cluster Lv ${lock.need}`}>🔒 Requires Lv {lock.need}</span>}
                    </div>
                    <div className="d-flex align-items-center gap-3" style={{minWidth:320}}>
                      <div className="bar" style={{width:180}}><div style={{width:`${s.xp}%`,background:clusterColor}}/></div>
                      <span className="sub" style={{width:70,textAlign:"right"}}>{s.xp}/100</span>
                      <div className="d-flex gap-2">
                        <button className="btn btn-sm btn-outline-secondary"
                          onClick={()=>questFromSection(s.name)}
                          disabled={lock.locked}
                          title={lock.locked?`Locked until cluster Lv ${lock.need}`:"Create a targeted quest on the board"}>
                          Generate quest
                        </button>
                        <button className="btn btn-sm btn-success"
                          onClick={()=>quickAcceptSection(s.name)}
                          disabled={lock.locked}
                          title={lock.locked?`Locked until cluster Lv ${lock.need}`:"Accept a targeted quest now"}>
                          Accept now
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {toast && <div className="toast">{toast}</div>}
        </div>

        {/* SESSION BUILDER SHEET */}
        <div className={`sheet-backdrop ${builderOpen ? "show" : ""}`} onClick={()=>setBuilderOpen(false)} />
        <div className={`sheet ${builderOpen ? "open" : ""}`} role="dialog" aria-modal="true">
          <div className="handle" />
          <div className="body">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="head">Session Builder</div>
                <div className="sub">
                  {builderQuest
                    ? <>Target: <strong>{builderQuest.section}</strong> • {builderQuest.title} • {builderQuest.detail} • {builderQuest.difficulty} • ~{builderQuest.est?.min}–{builderQuest.est?.max}m</>
                    : "No quest selected"}
                </div>
              </div>
              <button className="btn btn-sm btn-outline-secondary" onClick={()=>setBuilderOpen(false)}>Close</button>
            </div>

            {builderQuest && (
              <div className="row g-3 mt-2">
                {/* Warm-up tip */}
                <div className="col-12">
                  <div className="q-card p-3">
                    <div className="fw-semibold">Warm-up tip</div>
                    <div className="sub mt-1">{WARMUPS[builderQuest.section] || "1–2 min settle + outline the session goal"}</div>
                  </div>
                </div>

                {/* Timer */}
                <div className="col-md-6">
                  <div className="q-card p-3">
                    <div className="fw-semibold">Timer</div>
                    <div className="display-6 mt-1">{formatTime(timer)}</div>
                    <div className="d-flex gap-2 mt-2">
                      <button className="btn btn-sm btn-success" onClick={()=>setTimerRunning(v=>!v)}>{timerRunning ? "Pause" : "Start"}</button>
                      <button className="btn btn-sm btn-outline-secondary" onClick={()=>{setTimer(0); setTimerRunning(false);}}>Reset</button>
                    </div>
                  </div>
                </div>

                {/* RPE */}
                <div className="col-md-6">
                  <div className="q-card p-3">
                    <div className="fw-semibold">Effort (RPE)</div>
                    <input className="form-range rpe mt-2" type="range" min="1" max="10" value={rpe} onChange={(e)=>setRpe(Number(e.target.value))} />
                    <div className="d-flex justify-content-between">
                      <span className="sub">Easy</span>
                      <span className="sub">RPE: {rpe}</span>
                      <span className="sub">Max</span>
                    </div>
                  </div>
                </div>

                {/* Checklist */}
                <div className="col-12">
                  <div className="q-card p-3">
                    <div className="fw-semibold">Checklist</div>
                    <div className="form-check mt-2">
                      <input className="form-check-input" type="checkbox" id="s-chk-warm" checked={checks.warm} onChange={(e)=>setChecks(c=>({...c,warm:e.target.checked}))} />
                      <label className="form-check-label" htmlFor="s-chk-warm">Warm-up completed</label>
                    </div>
                    <div className="form-check">
                      <input className="form-check-input" type="checkbox" id="s-chk-main" checked={checks.main} onChange={(e)=>setChecks(c=>({...c,main:e.target.checked}))} />
                      <label className="form-check-label" htmlFor="s-chk-main">Main work completed</label>
                    </div>
                    <div className="form-check">
                      <input className="form-check-input" type="checkbox" id="s-chk-cool" checked={checks.cool} onChange={(e)=>setChecks(c=>({...c,cool:e.target.checked}))} />
                      <label className="form-check-label" htmlFor="s-chk-cool">Cooldown completed</label>
                    </div>

                    <div className="d-flex gap-2 mt-3">
                      <button
                        className="btn btn-success"
                        onClick={()=>{
                          finishQuest(builderQuest.id);
                          setBuilderOpen(false);
                          showToast("Session complete. XP awarded.");
                        }}
                      >
                        Finish
                      </button>
                      <button
                        className="btn btn-outline-secondary"
                        onClick={()=>{
                          abandonActive(builderQuest.id);
                          setBuilderOpen(false);
                          showToast("Quest failed. Try a lighter variant next time.");
                        }}
                      >
                        Fail
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
