// frontend/src/components/TelemetryHistory.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Table, Button } from "react-bootstrap";
import TelemetryEditModal from "./TelemetryEditModal";

export default function TelemetryHistory({ deviceId, metric, reloadKey, onChanged }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(() => { load(); }, [deviceId, metric, reloadKey]);

  const load = async () => {
    if (!deviceId) { setHistory([]); return; }
    setLoading(true);
    try {
      const res = await axios.get(`/telemetry/device/${deviceId}`);
      const list = (res.data || [])
        .filter(t => !metric || metric === "custom" ? true : t.metric === metric)
        .sort((a, b) => new Date(b.ts || b.timestamp || 0) - new Date(a.ts || b.timestamp || 0));
      setHistory(list);
    } catch (e) {
      console.error("load history", e);
      setHistory([]);
    } finally { setLoading(false); }
  };

  const remove = async (t) => {
    const id = t.id || t._id || (t._id && t._id.$oid);
    if (!id) return alert("Cannot delete: id missing");
    if (!window.confirm("Delete telemetry record?")) return;
    try {
      await axios.delete(`/telemetry/${id}`);
      await load();
      if (onChanged) onChanged();
    } catch (e) {
      console.error(e);
      alert("Delete failed");
    }
  };

  const openEdit = (t) => setEditing(t);

  return (
    <div>
      <h5 className="mb-3">Telemetry History</h5>
      <Table responsive bordered hover className="bg-white">
        <thead className="table-secondary">
          <tr>
            <th style={{ minWidth: 160 }}>Time</th>
            <th>Metric</th>
            <th>Value</th>
            <th style={{ minWidth: 160 }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {history.length === 0 && <tr><td colSpan="4" className="text-center">No telemetry</td></tr>}
          {history.map((t, idx) => {
            const id = t.id || t._id || (t._id && t._id.$oid) || idx;
            const ts = new Date(t.ts || t.timestamp || Date.now()).toLocaleString();
            return (
              <tr key={id}>
                <td>{ts}</td>
                <td>{t.metric}</td>
                <td>{t.value}</td>
                <td>
                  <Button size="sm" variant="outline-primary" className="me-2" onClick={() => openEdit(t)}>Edit</Button>
                  <Button size="sm" variant="outline-danger" onClick={() => remove(t)}>Delete</Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>

      {editing && (
        <TelemetryEditModal
          show={!!editing}
          telemetry={editing}
          onHide={() => setEditing(null)}
          onSaved={() => { setEditing(null); load(); if (onChanged) onChanged(); }}
        />
      )}
    </div>
  );
}
