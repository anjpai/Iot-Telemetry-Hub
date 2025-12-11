// src/components/AnalyticsPage.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import TelemetryCharts from "./TelemetryCharts";

const API = process.env.REACT_APP_API || "http://localhost:8080";

export default function AnalyticsPage(){
  const [devices, setDevices] = useState([]);
  const [device, setDevice] = useState(null);
  const [metric, setMetric] = useState("temperature");
  const [history, setHistory] = useState([]);

  useEffect(()=>{ axios.get(API + "/devices").then(r=>setDevices(r.data)).catch(()=>setDevices([])); },[]);

  const refresh = async () => {
    if(!device) return;
    const res = await axios.get(`${API}/telemetry/device/${device.id||device._id}?metric=${encodeURIComponent(metric)}`);
    setHistory(res.data||[]);
  };

  const stats = (arr)=>{
    if(!arr.length) return {min:"-", max:"-", avg:"-"};
    const vals = arr.map(a=>a.value||0);
    const min = Math.min(...vals), max = Math.max(...vals);
    const avg = (vals.reduce((s,v)=>s+v,0)/vals.length).toFixed(2);
    return {min, max, avg};
  };

  return (
    <div className="page page-analytics">
      <div className="page-header">
        <h1>Analytics</h1>
        <p className="muted">Metric analysis for selected device</p>
      </div>

      <div className="card">
        <div className="form-row">
          <label>Device</label>
          <select value={device ? (device.id||device._id) : ""} onChange={e => {
            const id = e.target.value;
            setDevice(devices.find(d => (d.id||d._id) === id) || null);
          }}>
            <option value="">-- select --</option>
            {devices.map(d => <option key={d.id||d._id} value={d.id||d._id}>{d.name} ({d.type})</option>)}
          </select>

          <label style={{marginLeft:12}}>Metric</label>
          <input value={metric} onChange={e=>setMetric(e.target.value)} style={{width:160}} />
          <button className="btn-primary" onClick={refresh} style={{marginLeft:12}}>Refresh</button>
          <button className="btn-outline" onClick={()=>{ setHistory([]); }}>Clear</button>
        </div>

        <div style={{marginTop:18}}>
          <div className="grid charts">
            <div className="card chart-card" style={{flex:2}}>
              <TelemetryCharts history={history} metric={metric} />
            </div>
            <div className="card recent-box" style={{flex:1}}>
              <h4>Stats</h4>
              <div style={{marginTop:8}}>
                {(() => {
                  const s = stats(history);
                  return (
                    <table style={{width:"100%"}}>
                      <tbody>
                        <tr><td>Min</td><td style={{textAlign:"right"}}>{s.min}</td></tr>
                        <tr><td>Avg</td><td style={{textAlign:"right"}}>{s.avg}</td></tr>
                        <tr><td>Max</td><td style={{textAlign:"right"}}>{s.max}</td></tr>
                      </tbody>
                    </table>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
