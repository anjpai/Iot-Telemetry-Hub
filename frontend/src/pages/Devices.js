
import React, {useEffect, useState} from 'react';
import axios from 'axios';

const API ='';

export default function Devices(){
  const [devices, setDevices] = useState([]);
  const [form, setForm] = useState({name:'',type:'',location:''});

  useEffect(()=>{ fetchDevices(); },[]);

  const fetchDevices = async ()=> {
    const res = await axios.get(API + '/devices');
    setDevices(res.data);
  };

  const add = async ()=> {
    await axios.post(API + '/devices', form);
    setForm({name:'',type:'',location:''});
    fetchDevices();
  };

  const del = async (id)=> {
    await axios.delete(API + '/devices/' + id);
    fetchDevices();
  };

  return (<div>
    <div className="card">
      <h3>Add Device</h3>
      <div style={{maxWidth:480}}>
        <input placeholder="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/><br/><br/>
        <input placeholder="Type" value={form.type} onChange={e=>setForm({...form,type:e.target.value})}/><br/><br/>
        <input placeholder="Location" value={form.location} onChange={e=>setForm({...form,location:e.target.value})}/><br/><br/>
        <button onClick={add}>Add Device</button>
      </div>
    </div>

    <div className="card">
      <h3>Devices</h3>
      <table style={{width:'100%'}}>
        <thead><tr><th>Name</th><th>Type</th><th>Location</th><th></th></tr></thead>
        <tbody>
          {devices.map(d=>(
            <tr key={d.id}><td>{d.name}</td><td>{d.type}</td><td>{d.location}</td>
              <td><button onClick={()=>del(d.id)}>Delete</button></td></tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>);
}

