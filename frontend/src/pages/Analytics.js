// src/pages/Analytics.js
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

const API = process.env.REACT_APP_API || ""; // '' so dev proxy in package.json works

export default function AnalyticsPage() {
  const [devices, setDevices] = useState([]);
  const [deviceId, setDeviceId] = useState("");
  const [metric, setMetric] = useState("temperature");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // load devices once
    fetchDevices();
  }, []);

  const fetchDevices = async () => {
    setError("");
    try {
      const res = await axios.get(API + "/devices");
      // Normalize id key: sometimes backend returns _id or id
      const list = (res.data || []).map((d) => ({
        id: d.id || d._id || d._id?.$oid || d._id?.toString(),
        name: d.name || d.device || d.id,
        type: d.type,
      }));
      setDevices(list);
    } catch (e) {
      console.error(e);
      setError("Failed to load devices. Check backend/gateway & CORS. See console for details.");
    }
  };

  const refreshAnalytics = async () => {
    if (!deviceId) {
      setError("Select a device first.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      // call telemetry endpoint with optional metric query param
      const endpoint = API + `/telemetry/device/${encodeURIComponent(deviceId)}`
        + (metric ? `?metric=${encodeURIComponent(metric)}` : "");
      const res = await axios.get(endpoint);
      setHistory(res.data || []);
    } catch (e) {
      console.error(e);
      setError("Failed to load telemetry. Check backend/gateway & CORS. See console for details.");
      setHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const chartData = {
    labels: history.map((h) => new Date(h.ts || h.timestamp || Date.now()).toLocaleString()),
    datasets: [
      {
        label: metric || "value",
        data: history.map((h) => h.value),
        fill: false,
        tension: 0.2,
      },
    ],
  };

  return (
    <div>
      <h2 style={{ marginBottom: 18 }}>Analytics</h2>

      <div style={{ display: "flex", gap: 16, alignItems: "flex-end", marginBottom: 18 }}>
        <div style={{ minWidth: 280 }}>
          <label style={{ display: "block", marginBottom: 6 }}>Device</label>
          <select
            className="form-control"
            value={deviceId}
            onChange={(e) => setDeviceId(e.target.value)}
          >
            <option value="">-- select --</option>
            {devices.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} {d.type ? `(${d.type})` : ""}
              </option>
            ))}
          </select>
        </div>

        <div style={{ minWidth: 220 }}>
          <label style={{ display: "block", marginBottom: 6 }}>Metric</label>
          <input
            className="form-control"
            value={metric}
            onChange={(e) => setMetric(e.target.value)}
            placeholder="e.g. temperature"
          />
        </div>

        <div>
          <button className="btn btn-primary" onClick={refreshAnalytics} disabled={loading}>
            {loading ? "Loading…" : "Refresh"}
          </button>
          <button
            style={{ marginLeft: 8 }}
            className="btn btn-light"
            onClick={() => { setHistory([]); setError(""); }}
          >
            Clear
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div style={{ display: "flex", gap: 20 }}>
        <div style={{ flex: 1, minHeight: 220, background: "#fff", padding: 12, borderRadius: 8 }}>
          {history.length === 0 ? (
            <div style={{ color: "#666" }}>No analytics yet — pick device & metric and click Refresh.</div>
          ) : (
            <Line data={chartData} />
          )}
        </div>

        <div style={{ width: 420 }}>
          <div style={{ background: "#fff", padding: 12, borderRadius: 8 }}>
            <h5 style={{ marginTop: 0 }}>Recent readings</h5>
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Metric</th>
                  <th>Value</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h, i) => (
                  <tr key={i}>
                    <td>{new Date(h.ts || h.timestamp || Date.now()).toLocaleString()}</td>
                    <td>{h.metric}</td>
                    <td>{h.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
