// src/components/DeviceEditModal.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";

const API = process.env.REACT_APP_API || "http://localhost:8080";

export default function DeviceEditModal({ device = {}, onClose, onSaved }) {
  const [form, setForm] = useState({ name:"", type:"", location:"" , id: null});
  useEffect(()=>{ if(device){ setForm({ name: device.name||"", type: device.type||"", location: device.location||"", id: device.id||device._id||null }) } }, [device]);

  const save = async ()=>{
    try{
      if(form.id){
        await axios.put(`${API}/devices/${form.id}`, { name: form.name, type: form.type, location: form.location });
      } else {
        await axios.post(`${API}/devices`, { name: form.name, type: form.type, location: form.location });
      }
      onSaved && onSaved();
    } catch(e){ alert("Save failed"); }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <h3>{form.id ? "Edit Device" : "Add Device"}</h3>
        <div className="form-row">
          <label>Name</label>
          <input value={form.name} onChange={e=>setForm({...form, name:e.target.value})} />
        </div>
        <div className="form-row">
          <label>Type</label>
          <input value={form.type} onChange={e=>setForm({...form, type:e.target.value})} />
        </div>
        <div className="form-row">
          <label>Location</label>
          <input value={form.location} onChange={e=>setForm({...form, location:e.target.value})} />
        </div>

        <div style={{marginTop:12, textAlign:"right"}}>
          <button className="btn-outline" onClick={onClose}>Cancel</button>{" "}
          <button className="btn-primary" onClick={save}>{form.id ? "Save" : "Create"}</button>
        </div>
      </div>
    </div>
  );
}
