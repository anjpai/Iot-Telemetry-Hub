// src/components/DevicesList.jsx
import React, { useEffect, useState } from "react";
import { Table, Button, Container, Row, Col } from "react-bootstrap";
import axios from "axios";
import DeviceEditModal from "./DeviceEditModal";

export default function DevicesList() {
  const [devices, setDevices] = useState([]);
  const [selected, setSelected] = useState(null);
  const [showEdit, setShowEdit] = useState(false);

  const load = async () => {
    try {
      const res = await axios.get("/devices");
      setDevices(res.data || []);
    } catch (e) {
      console.error("Failed to load devices", e);
      setDevices([]);
    }
  };

  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    if (!window.confirm("Delete this device?")) return;
    try {
      await axios.delete(`/devices/${id}`);
      load();
    } catch (e) {
      console.error(e);
      alert("Delete failed");
    }
  };

  const openEdit = (device) => {
    setSelected(device);
    setShowEdit(true);
  };

  const onSaved = () => {
    setShowEdit(false);
    setSelected(null);
    load();
  };

  return (
    <Container fluid>
      <Row className="mb-4">
        <Col>
          <h5>Devices</h5>
        </Col>
      </Row>

      <Row>
        <Col>
          <Table bordered hover responsive className="bg-white shadow-sm">
            <thead className="table-dark">
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Type</th>
                <th>Location</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {devices.length === 0 && (
                <tr><td colSpan="5" className="text-center">No devices</td></tr>
              )}
              {devices.map((d, i) => (
                <tr key={d.id || d._id || i}>
                  <td>{i + 1}</td>
                  <td>{d.name}</td>
                  <td>{d.type}</td>
                  <td>{d.location}</td>
                  <td>
                    <Button size="sm" variant="outline-primary" className="me-2"
                      onClick={() => openEdit(d)}>Edit</Button>
                    <Button size="sm" variant="outline-danger"
                      onClick={() => remove(d.id || d._id)}>Delete</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Col>
      </Row>

      <DeviceEditModal
        show={showEdit}
        device={selected}
        onHide={() => setShowEdit(false)}
        onSaved={onSaved}
      />
    </Container>
  );
}
