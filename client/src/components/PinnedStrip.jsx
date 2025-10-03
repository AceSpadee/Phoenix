import React from "react";
import { CLUSTER_COLORS } from "../lib/colors";
import { rgba } from "../lib/utils";

export default function PinnedStrip({ pinned = [], onStart = ()=>{} }) {
  if (!pinned.length) {
    return (
      <div className="glass p-2 mt-3 text-secondary small d-flex align-items-center gap-2">
        <span style={{fontSize:'1.1rem'}}>👻</span>
        No pinned quests yet. Pin one to keep it here.
      </div>
    );
  }
  const show = pinned.slice(0, 2);
  return (
    <div className="glass p-2 mt-3">
      <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap">
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <span className="pill">PINNED</span>
          {show.map(p => (
            <div key={p.id} className="d-flex align-items-center gap-2">
              <span className="chip">{p.title}</span>
              <div className="bar" style={{ width: 120, height: 8 }}>
                <div style={{
                  width: p.accepted ? "40%" : "0%",
                  background: CLUSTER_COLORS[p.tag] || "var(--accent)",
                  boxShadow: `0 0 12px ${rgba(CLUSTER_COLORS[p.tag] || "#ff79f6", 0.45)} inset`,
                }} />
              </div>
              <span className="sub">{p.xp}</span>
            </div>
          ))}
        </div>
        <div className="text-secondary small d-none d-md-block">Tip: Pin 1–2 quests to keep them handy.</div>
        <button className="btn btn-sm btn-outline-secondary btn-ghost ms-auto" onClick={onStart}>Start</button>
      </div>
    </div>
  );
}
