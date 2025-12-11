// src/components/TelemetryPage.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import TelemetryCharts from "./TelemetryCharts";

const API = process.env.REACT_APP_API || "http://localhost:8080";

export default function TelemetryPage(){
  const [devices, setDevices] = useState([]);
  const [device, setDevice] = useState(null);
  const [metric, setMetric] = useState("temperature");
  const [value, setValue] = useState("");
  const [history, setHistory] = useState([]);

  useEffect(()=>{ axios.get(API + "/devices").then(r=>setDevices(r.data)).catch(()=>setDevices([])); },[]);

  useEffect(()=>{ if(device) loadHistory(device.id||device._id); }, [device, metric]);

  const loadHistory = async (id) => {
    try {
      const res = await axios.get(`${API}/telemetry/device/${id}${metric ? "?metric="+encodeURIComponent(metric):""}`);
      setHistory(res.data || []);
    } catch(e){ setHistory([]); }
  };

  const send = async () => {
    if(!device) return alert("Pick device");
    try {
      await axios.post(`${API}/telemetry`, { deviceId: device.id||device._id, metric, value: parseFloat(value) });
      setValue("");
      loadHistory(device.id||device._id);
    } catch(e){ alert("Send failed"); }
  };

  return (
    <div className="page page-telemetry">
      <div className="page-header">
        <h1>Telemetry</h1>
        <p className="muted">Send telemetry and inspect recent readings</p>
      </div>

      <div className="grid">
        <div className="card">
          <h4>Send Telemetry</h4>
          <div className="form-row">
            <label>Device</label>
            <select value={device ? (device.id||device._id) : ""} onChange={e => {
              const id = e.target.value;
              const d = devices.find(x => (x.id||x._id) === id);
              setDevice(d || null);
            }}>
              <option value="">-- choose --</option>
              {devices.map(d => <option key={d.id||d._id} value={d.id||d._id}>{d.name} ({d.type})</option>)}
            </select>
          </div>

          <div className="form-row">
            <label>Metric</label>
            <select value={metric} onChange={e=>setMetric(e.target.value)}>
              <option value="temperature">temperature</option>
              <option value="humidity">humidity</option>
              <option value="pressure">pressure</option>
              <option value="custom">custom (type below)</option>
            </select>
          </div>

          <div className="form-row">
            <label>Value</label>
            <input value={value} onChange={e=>setValue(e.target.value)} placeholder="numeric value" />
          </div>

          <div style={{marginTop:10}}>
            <button className="btn-primary" onClick={send}>Send</button>{" "}
            <button className="btn-outline" onClick={()=>{ setValue(""); }}>Clear</button>
          </div>
        </div>

        <div className="card">
          <h4>Telemetry Chart</h4>
          <TelemetryCharts history={history} metric={metric} />
        </div>
      </div>

      <div className="card">
        <h4>History</h4>
        <table className="table">
          <thead><tr><th>Time</th><th>Metric</th><th>Value</th></tr></thead>
          <tbody>
            {history.map((h, idx) => (
              <tr key={idx}>
                <td>{ new Date(h.ts || h.timestamp || Date.now()).toLocaleString() }</td>
                <td>{h.metric}</td>
                <td>{h.value}</td>
              </tr>
            ))}
            {!history.length && <tr><td colSpan={3} className="muted">No telemetry yet</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
