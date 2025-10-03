import React from "react";
import { NavLink } from "react-router-dom";

export default function TopNav({ userLevel = 1, playerRank = "Initiate", playerName = "Your Name" }) {
  return (
    <nav className="navbar navbar-dark sticky-top">
      <div className="container-xxl py-2">
        {/* w-100 so ms-auto on links can push to the edge */}
        <div className="d-flex align-items-center gap-3 w-100">
          {/* Brand (left) */}
          <div className="d-flex align-items-center gap-2">
            <div
              className="d-grid place-items-center border rounded-3"
              style={{ borderColor: "var(--line)", width: 36, height: 36, fontSize: 12 }}
            >
              A
            </div>
            <span className="fs-5 fw-semibold">Ascend</span>
          </div>

          {/* Badges (middle) */}
          <div className="d-flex align-items-center gap-2">
            <span className="badge text-bg-dark">{`Lv ${userLevel}`}</span>
            <span className="badge text-bg-dark">{`Rank: ${playerRank}`}</span>
            <span className="text-secondary small">{`Adventurer: ${playerName}`}</span>
          </div>

          {/* Links (flush right) */}
          <div className="d-none d-md-flex align-items-center gap-2 ms-auto">
            <NavLink to="/" end className={({ isActive }) => `pill ${isActive ? "chip-on" : ""}`}>Dashboard</NavLink>
            <NavLink to="/challenges4" className={({ isActive }) => `pill ${isActive ? "chip-on" : ""}`}>Challenges</NavLink>
            <NavLink to="/challengesbody6" className={({ isActive }) => `pill ${isActive ? "chip-on" : ""}`}>Body</NavLink>
            <NavLink to="/history2" className={({ isActive }) => `pill ${isActive ? "chip-on" : ""}`}>History</NavLink>
            <NavLink to="/profile4" className={({ isActive }) => `pill ${isActive ? "chip-on" : ""}`}>Profile</NavLink>
            <NavLink to="/settings3" className={({ isActive }) => `pill ${isActive ? "chip-on" : ""}`}>Settings</NavLink>
          </div>
        </div>
      </div>
    </nav>
  );
}
