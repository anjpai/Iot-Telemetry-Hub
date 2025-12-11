// src/components/DevicesPage.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import DeviceEditModal from "./DeviceEditModal";
import { FaEdit, FaTrash } from "react-icons/fa";

const API = process.env.REACT_APP_API || "http://localhost:8080";

export default function DevicesPage(){
  const [devices, setDevices] = useState([]);
  const [editing, setEditing] = useState(null);
  const [loading,setLoading] = useState(true);

  const load = ()=> {
    setLoading(true);
    axios.get(API + "/devices").then(r=>setDevices(r.data)).catch(()=>setDevices([])).finally(()=>setLoading(false));
  };

  useEffect(()=>{ load(); },[]);

  const onSave = (saved)=>{
    setEditing(null);
    load();
  };

  const onDelete = async (id)=>{
    if(!window.confirm("Delete device and telemetry?")) return;
    await axios.delete(`${API}/devices/${id}`).catch(e=>alert("Delete failed"));
    load();
  };

  return (
    <div className="page page-devices">
      <div className="page-header">
        <h1>Devices</h1>
        <p className="muted">Manage connected devices</p>
      </div>

      <div className="card">
        <div className="table-actions">
          <button className="btn-primary" onClick={()=>setEditing({})}>Add Device</button>
        </div>

        <table className="table devices-table">
          <thead>
            <tr><th>#</th><th>Name</th><th>Type</th><th>Location</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {devices.map((d, idx) => (
              <tr key={d.id||d._id}>
                <td>{idx+1}</td>
                <td>{d.name}</td>
                <td>{d.type}</td>
                <td>{d.location}</td>
                <td className="actions">
                  <button className="icon-btn" title="Edit" onClick={()=>setEditing(d)}><FaEdit/></button>
                  <button className="icon-btn danger" title="Delete" onClick={()=>onDelete(d.id||d._id)}><FaTrash/></button>
                </td>
              </tr>
            ))}
            {!devices.length && <tr><td colSpan={5} className="muted">No devices yet</td></tr>}
          </tbody>
        </table>
      </div>

      {editing!==null && <DeviceEditModal device={editing} onClose={()=>setEditing(null)} onSaved={onSave} />}
    </div>
  );
}
