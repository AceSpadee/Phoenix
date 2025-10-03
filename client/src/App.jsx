import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./main.css";

import TopNav from "./components/TopNav";
import DashboardGuildBoard from "./pages/DashboardGuildBoard";
import { getProfile } from "./data/client";

export default function App() {
  const [theme, setTheme] = useState("theme-aurora");
  const [profile, setProfile] = useState({ level: 1, name: "Your Name", rank: "Initiate" });

  useEffect(() => {
    const ctrl = new AbortController();
    getProfile(ctrl.signal)
      .then((p) => {
        setProfile({
          level: p.level ?? 1,
          name: p.name ?? "Adventurer",
          rank: p.rank ?? "Initiate",
        });
        if (p.theme) setTheme(p.theme);
      })
      .catch((err) => console.warn(err.message));
    return () => ctrl.abort();
  }, []);

  return (
    <div data-bs-theme="dark" className={theme}>
      <div className="cp-bg min-vh-100">
        <TopNav userLevel={profile.level} playerRank={profile.rank} playerName={profile.name} />
        <div className="container-xxl py-4">
          <DashboardGuildBoard />
        </div>
      </div>
    </div>
  );
}
