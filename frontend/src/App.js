// src/App.js
import React, { useState } from "react";
import Topbar from "./components/Topbar";
import Sidebar from "./components/Sidebar";
import DashboardPage from "./components/DashboardPage";
import DevicesPage from "./components/DevicesPage";
import TelemetryPage from "./components/TelemetryPage";
import AnalyticsPage from "./components/AnalyticsPage";
import "./index.css";

export default function App() {
  const [route, setRoute] = useState("dashboard");

  return (
    <div className="app-root">
      <Topbar onNavigate={setRoute} active={route} />
      <div className="app-body">
        <Sidebar onNavigate={setRoute} active={route} />
        <main className="app-main">
          {route === "dashboard" && <DashboardPage />}
          {route === "devices" && <DevicesPage />}
          {route === "telemetry" && <TelemetryPage />}
          {route === "analytics" && <AnalyticsPage />}
        </main>
      </div>
    </div>
  );
}
