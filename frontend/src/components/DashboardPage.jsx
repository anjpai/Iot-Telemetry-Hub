// src/components/DashboardPage.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import TelemetryCharts from "./TelemetryCharts";

const API = process.env.REACT_APP_API || "http://localhost:8080";

function KPI({ title, value, delta }) {
  return (
    <div className="kpi-card">
      <div className="kpi-title">{title}</div>
      <div className="kpi-value">{value}</div>
      {delta !== undefined && <div className={`kpi-delta ${delta>=0?"pos":"neg"}`}>{delta>=0?`+${delta}%`:`${delta}%`}</div>}
    </div>
  );
}

export default function DashboardPage() {
  const [devices, setDevices] = useState([]);
  const [telemetry, setTelemetry] = useState([]); // all telemetry (small sample)
  const [sampleSeries, setSampleSeries] = useState([]);

  useEffect(()=>{ axios.get(API + "/devices").then(r=>setDevices(r.data)).catch(()=>setDevices([])); },[]);

  // load telemetry for first device (sample) AND load a small set of telemetry for KPI calc
  useEffect(() => {
    if (!devices || devices.length===0) return;
    const id = devices[0].id || devices[0]._id;
    // load recent telemetry for the first device (for chart)
    axios.get(`${API}/telemetry/device/${id}`).then(r=>{
      const arr = r.data || [];
      setSampleSeries(arr.filter(x => x.metric)); // keep full list for chart
    }).catch(()=>setSampleSeries([]));

    // Also fetch telemetry for all devices (or a limited set) to compute KPIs.
    // For simplicity we'll fetch telemetry for each device sequentially (small deployments OK).
    (async () => {
      try {
        const all = [];
        for (const d of devices) {
          const did = d.id || d._id;
          const res = await axios.get(`${API}/telemetry/device/${did}`).catch(()=>({data:[]}));
          // attach deviceId so we can group if needed
          const enriched = (res.data || []).map(t => ({...t, deviceId: did}));
          all.push(...enriched);
        }
        setTelemetry(all);
      } catch (e) {
        setTelemetry([]);
      }
    })();
  }, [devices]);

  // helper: compute avg for a metric
  const avgFor = (metricName) => {
    const vals = (telemetry || []).filter(t => t.metric === metricName).map(t => Number(t.value || 0));
    if (!vals.length) return "-";
    const avg = vals.reduce((s,v)=>s+v,0) / vals.length;
    return Number(avg).toFixed(1);
  };

  // counts / quick stats
  const deviceCount = devices.length;
  const active24h = deviceCount ? Math.max(0, Math.round(deviceCount * 0.8)) : 0; // placeholder logic

  return (
    <div className="page page-dashboard">
      <div className="page-header">
        <h1>Overview</h1>
        <p className="muted">Realtime device & telemetry summary</p>
      </div>

      <div className="grid kpis">
        <KPI title="Devices" value={deviceCount} />
        <KPI title="Active (24h)" value={ active24h }  />
        <KPI title="Avg Temp" value={avgFor("temperature")} />
        <KPI title="Avg Humidity" value={avgFor("humidity")} />
        <KPI title="Avg Pressure" value={avgFor("pressure")} />
      </div>

{/*       <div className="grid charts"> */}
{/*         <div className="card chart-card"> */}
{/*           <h3>Recent readings (sample)</h3> */}
{/*           <TelemetryCharts history={sampleSeries} metric={sampleSeries.length ? sampleSeries[0]?.metric : "value"} /> */}
{/*         </div> */}

{/*         <div className="card recent-box"> */}
{/*           <h4>Quick actions</h4> */}
{/*           <p className="muted">Edit devices, send test telemetry, or view analytics.</p> */}
{/*           <div style={{marginTop:12}}> */}
{/*             <button className="btn-primary">Add Device</button>{" "} */}
{/*             <button className="btn-outline">Send Test Telemetry</button> */}
{/*           </div> */}
{/*         </div> */}
{/*       </div> */}
    </div>
  );
}
