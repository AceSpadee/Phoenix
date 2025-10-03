// import React from "react";
// import ReactDOM from "react-dom/client";
// import { BrowserRouter, Routes, Route } from "react-router-dom";

// import App from "./App.jsx";
// import Bodywireframe from "./pages/bodywireframe.jsx";
// import BodyTest2 from "./pages/bodyTest2.jsx";
// import BodyTest3 from "./pages/bodyTest3.jsx";
// import BodyTest4 from "./pages/bodyTest4.jsx";
// import BodyTest5 from "./pages/bodyTest5.jsx";
// import BodyTest6 from "./pages/bodyTest6.jsx";
// import BodyTest7 from "./pages/bodyTest7.jsx";
// import BodyTest8 from "./pages/bodyTest8.jsx";
// import BodyTest9 from "./pages/bodyTest9.jsx";
// import BodyTest10 from "./pages/bodyTest10.jsx";
// import BodyTest11 from "./pages/bodyTest11.jsx";
// import BodyTest12 from "./pages/bodyTest12.jsx";
// import BodyTest13 from "./pages/bodyTest13.jsx";
// import BodyTest14 from "./pages/bodyTest14.jsx";
// import BodyTest15 from "./pages/bodyTest15.jsx";

// import DashTest1 from "./pages/dashTest1.jsx";
// import DashTest2 from "./pages/dashTest2.jsx";
// import DashTest3 from "./pages/dashTest3.jsx";
// import DashTest4 from "./pages/dashTest4.jsx";
// import DashTest5 from "./pages/dashTest5.jsx";
// import DashTest6 from "./pages/dashTest6.jsx";
// import DashTest7 from "./pages/dashTest7.jsx";
// import DashTest8 from "./pages/dashTest8.jsx";
// import DashTest9 from "./pages/dashTest9.jsx";
// import DashTest10 from "./pages/dashTest10.jsx";
// import DashTest11 from "./pages/dashTest11.jsx";
// import DashTest12 from "./pages/dashTest12.jsx";

// import ProfileTest1 from "./pages/profileTest1.jsx";
// import ProfileTest2 from "./pages/profileTest2.jsx";
// import ProfileTest3 from "./pages/profileTest3.jsx";

// import HistoryTest1 from "./pages/historyTest1.jsx";
// import HistoryTest3 from "./pages/historyTest3.jsx";

// import SettingsTest1 from "./pages/settingsTest1.jsx";
// import SettingsTest2 from "./pages/settingsTest2.jsx";

// // ================================================================================
// import ChallengesHubTest1 from "./pages/challengeshubTest1.jsx";
// import ChallengesHubTest2 from "./pages/challengeshubTest2.jsx";
// import ChallengesHubTest3 from "./pages/challengeshubTest3.jsx";

// import BodyChallengesTest1 from "./pages/challengesbodyTest1.jsx";
// import BodyChallengesTest2 from "./pages/challengesbodyTest2.jsx";
// import BodyChallengesTest3 from "./pages/challengesbodyTest3.jsx";
// import BodyChallengesTest4 from "./pages/challengebodyTest4.jsx";
// import BodyChallengesTest5 from "./pages/challengesbodyTest5.jsx";
// import BodyChallengesTest6 from "./pages/challengesbodyTest6.jsx";

// import GatesTrialsTest1 from "./pages/GatesTrialsTest1.jsx";
// import GatesTrialsTest2 from "./pages/GatesTrialsTest2.jsx";

// // ===================================================

// const root = ReactDOM.createRoot(document.getElementById("root"));
// root.render(
//   <BrowserRouter>
//     <Routes>
//       {/* Home + hubs */}
//       <Route path="/" element={<App />} />
//       <Route path="/body" element={<Bodywireframe />} />
//       <Route path="/body2" element={<BodyTest2 />} />
//       <Route path="/body3" element={<BodyTest3 />} />
//       <Route path="/body4" element={<BodyTest4 />} />
//       <Route path="/body5" element={<BodyTest5 />} />
//       {/* new layout change */}
//       <Route path="/body6" element={<BodyTest6 />} />
//       {/* new layout change */}
//       <Route path="/body7" element={<BodyTest7 />} />
//       {/* new layout change */}
//       <Route path="/body8" element={<BodyTest8 />} />
//       {/* merge layout change */}
//       <Route path="/body9" element={<BodyTest9 />} />
//       {/* theme layout change */}
//       <Route path="/body10" element={<BodyTest10 />} />
//       {/* cyberpunk theme layout change */}
//       <Route path="/body11" element={<BodyTest11 />} />
//       <Route path="/body12" element={<BodyTest12 />} />
//       <Route path="/body13" element={<BodyTest13 />} />
//       <Route path="/body14" element={<BodyTest14 />} />
//       <Route path="/body15" element={<BodyTest15 />} />

//       {/* Dashboard layout */}
//       <Route path="/dash1" element={<DashTest1 />} />
//       <Route path="/dash2" element={<DashTest2 />} />
//       <Route path="/dash3" element={<DashTest3 />} />
//       <Route path="/dash4" element={<DashTest4 />} />
//       <Route path="/dash5" element={<DashTest5 />} />
//       <Route path="/dash6" element={<DashTest6 />} />
//       <Route path="/dash7" element={<DashTest7 />} />
//       <Route path="/dash8" element={<DashTest8 />} />
//       <Route path="/dash9" element={<DashTest9 />} />
//       <Route path="/dash10" element={<DashTest10 />} />
//       <Route path="/dash11" element={<DashTest11 />} />
//       <Route path="/dash12" element={<DashTest12 />} />

//       <Route path="/profile1" element={<ProfileTest1 />} />
//       <Route path="/profile2" element={<ProfileTest2 />} />
//       <Route path="/profile3" element={<ProfileTest3 />} />

//       <Route path="/history1" element={<HistoryTest1 />} />
//       <Route path="/history3" element={<HistoryTest3 />} />

//       <Route path="/settings1" element={<SettingsTest1 />} />
//       <Route path="/settings2" element={<SettingsTest2 />} />

//       <Route path="/gatetrial1" element={<GatesTrialsTest1 />} />
//       <Route path="/gatetrial2" element={<GatesTrialsTest2 />} />

//       {/* ===================================================================== */}
//       <Route path="/challenges1" element={<ChallengesHubTest1 />} />
//       <Route path="/challenges2" element={<ChallengesHubTest2 />} />
//       <Route path="/challenges3" element={<ChallengesHubTest3 />} />

//       <Route path="/challengesbody1" element={<BodyChallengesTest1 />} />
//       <Route path="/challengesbody2" element={<BodyChallengesTest2 />} />
//       <Route path="/challengesbody3" element={<BodyChallengesTest3 />} />
//       <Route path="/challengesbody4" element={<BodyChallengesTest4 />} />
//       <Route path="/challengesbody5" element={<BodyChallengesTest5 />} />


//       {/* ===================================================================== */}
//       {/* final layout */}
//       <Route path="/dash13" element={<DashTest13 />} />
//       <Route path="/profile4" element={<ProfileTest4 />} />
//       {/* (maybe) */}
//       <Route path="/history2" element={<HistoryTest2 />} />
//       <Route path="/settings3" element={<SettingsTest3 />} />
//       <Route path="/challenges4" element={<ChallengesHubTest4 />} />
//       {/* body challenges route */}
//       <Route path="/challengesbody6" element={<BodyChallengesTest6 />} />

//       {/* other clusters not built yet */}
//       <Route path="/challengesmind1" element={<MindChallengesTest1 />} />
//       <Route path="/challengesspirit1" element={<SpiritChallengesTest1 />} />
//       <Route path="/challengesknowledge1" element={<KnowledgeChallengesTest1 />} />

//     </Routes>
//   </BrowserRouter>
// );


import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import App from "./App.jsx";

// existing test pages
import ProfileTest4 from "./pages/testing/profileTest4.jsx";
import HistoryTest2 from "./pages/historyTest2.jsx";
import SettingsTest3 from "./pages/testing/settingsTest3.jsx";
import ChallengesHubTest4 from "./pages/testing/challengeshubTest4.jsx";
import BodyChallengesTest6 from "./pages/testing/challengesbodyTest6.jsx";
import MindChallengesTest1 from "./pages/testing/challengesmindTest1.jsx";
import SpiritChallengesTest1 from "./pages/testing/challengesspiritTest1.jsx";
import KnowledgeChallengesTest1 from "./pages/testing/challengesknowledgeTest1.jsx";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <BrowserRouter>
    <Routes>
      {/* Home */}
      <Route path="/" element={<App />} />

      {/* Keep your test routes */}
      <Route path="/profile4" element={<ProfileTest4 />} />
      <Route path="/history2" element={<HistoryTest2 />} />
      <Route path="/settings3" element={<SettingsTest3 />} />
      <Route path="/challenges4" element={<ChallengesHubTest4 />} />
      <Route path="/challengesbody6" element={<BodyChallengesTest6 />} />
      <Route path="/challengesmind1" element={<MindChallengesTest1 />} />
      <Route path="/challengesspirit1" element={<SpiritChallengesTest1 />} />
      <Route path="/challengesknowledge1" element={<KnowledgeChallengesTest1 />} />
    </Routes>
  </BrowserRouter>
);