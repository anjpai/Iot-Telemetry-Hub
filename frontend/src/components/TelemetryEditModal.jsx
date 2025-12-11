// frontend/src/components/TelemetryEditModal.jsx
import React, { useEffect, useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import axios from "axios";

export default function TelemetryEditModal({ show, onHide, telemetry, onSaved }) {
  const [form, setForm] = useState({ metric: "", value: "" });

  useEffect(() => {
    if (telemetry) {
      setForm({ metric: telemetry.metric || "", value: telemetry.value?.toString() || "" });
    }
  }, [telemetry]);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async () => {
    const id = telemetry.id || telemetry._id || (telemetry._id && telemetry._id.$oid);
    if (!id) return alert("Missing id");
    try {
      await axios.put(`/telemetry/${id}`, { metric: form.metric, value: parseFloat(form.value) });
      if (onSaved) onSaved();
    } catch (e) {
      console.error("save telemetry", e);
      alert("Save failed");
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton><Modal.Title>Edit telemetry</Modal.Title></Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Group className="mb-2">
            <Form.Label>Metric</Form.Label>
            <Form.Control name="metric" value={form.metric} onChange={handle} />
          </Form.Group>
          <Form.Group className="mb-2">
            <Form.Label>Value</Form.Label>
            <Form.Control name="value" value={form.value} onChange={handle} />
          </Form.Group>
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>Cancel</Button>
        <Button variant="primary" onClick={save}>Save</Button>
      </Modal.Footer>
    </Modal>
  );
}
