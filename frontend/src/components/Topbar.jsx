// src/components/Topbar.jsx
import React from "react";

export default function Topbar({ /* onNavigate, active */ }) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="brand">
          <div className="brand-mark">IoT</div>
          <div className="brand-text">
            Telemetry Hub <span className="brand-sub">Operator</span>
          </div>
        </div>
      </div>

      {/* simplified right area: user / quick actions (no duplicate nav) */}
      <div className="topbar-right">
        {/* replace with real user/info or keep empty */}
        <div style={{display:"flex", alignItems:"center", gap:12}}>
          <div style={{color:"rgba(255,255,255,0.9)", fontWeight:600}}>Operator</div>
          <div style={{background:"rgba(255,255,255,0.08)", padding:"6px 8px", borderRadius:8, color:"#fff"}}>v1.0</div>
        </div>
      </div>
    </header>
  );
}
