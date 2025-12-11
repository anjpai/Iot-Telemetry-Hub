// src/components/Sidebar.jsx
import React from "react";
import { FaTachometerAlt, FaMicrochip, FaDatabase, FaChartLine } from "react-icons/fa";

export default function Sidebar({ onNavigate, active }) {
  return (
    <aside className="sidebar">
      <nav>
        <ul>
          <li className={active==="dashboard"?"active":""} onClick={()=>onNavigate("dashboard")}><FaTachometerAlt/> <span>Overview</span></li>
          <li className={active==="devices"?"active":""} onClick={()=>onNavigate("devices")}><FaMicrochip/> <span>Devices</span></li>
          <li className={active==="telemetry"?"active":""} onClick={()=>onNavigate("telemetry")}><FaDatabase/> <span>Telemetry</span></li>
          <li className={active==="analytics"?"active":""} onClick={()=>onNavigate("analytics")}><FaChartLine/> <span>Analytics</span></li>
        </ul>
      </nav>
      <div className="sidebar-footer">v1.0</div>
    </aside>
  );
}
