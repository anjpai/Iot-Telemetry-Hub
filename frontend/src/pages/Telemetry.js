// frontend/src/pages/Telemetry.js
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Container, Row, Col, Button, Form } from "react-bootstrap";
import Select from "react-select";
import TelemetryCharts from "../components/TelemetryCharts";
import TelemetryHistory from "../components/TelemetryHistory";

const API ='';

/**
 * Telemetry page (route)
 * - device selector (searchable)
 * - metric selector
 * - send telemetry form
 * - charts and history components (history has edit/delete)
 *
 * Also reads optional URL query ?device=<id> to pre-select a device when coming from Dashboard "View".
 */
export default function TelemetryPage() {
  const [devices, setDevices] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [metric, setMetric] = useState("temperature");
  const [value, setValue] = useState("");
  const [historyReloadKey, setHistoryReloadKey] = useState(0);

  useEffect(() => { loadDevices(); readQueryDevice(); }, []);

  // read ?device= from URL and auto-select
  const readQueryDevice = () => {
    try {
      const params = new URLSearchParams(window.location.search);
      const deviceQ = params.get("device");
      if (deviceQ) {
        // we'll set after devices load
        // store in state as a temporary wanted id
        setTimeout(() => setSelectedDevice({ value: deviceQ, label: deviceQ }), 200);
      }
    } catch (e) { /* ignore */ }
  };

  const loadDevices = async () => {
    try {
      const res = await axios.get("/devices");
      const opts = (res.data || []).map(d => {
        const id = d.id || d._id || (d._id && d._id.$oid) || "";
        return { label: `${d.name || id} (${d.type || "unknown"})`, value: id, meta: d };
      });
      setDevices(opts);
      // if query param requested a device, choose it
      const params = new URLSearchParams(window.location.search);
      const q = params.get("device");
      if (q) {
        const found = opts.find(o => o.value === q);
        if (found) setSelectedDevice(found);
      } else if (opts.length && !selectedDevice) {
        setSelectedDevice(opts[0]);
      }
    } catch (e) {
      console.error("load devices failed", e);
      setDevices([]);
    }
  };

  const sendTelemetry = async () => {
    if (!selectedDevice || !selectedDevice.value) return alert("Please select a device.");
    if (!metric) return alert("Select metric");
    if (value === "" || value === null) return alert("Enter a value");
    const payload = {
      deviceId: selectedDevice.value,
      metric,
      value: parseFloat(value),
      ts: new Date().toISOString()
    };
    try {
      await axios.post("/telemetry", payload);
      setValue("");
      // bump reload key so TelemetryHistory and charts reload
      setHistoryReloadKey(k => k + 1);
    } catch (e) {
      console.error("send fail", e);
      alert("Send failed");
    }
  };

  return (
    <Container fluid>
      <Row className="mb-4">
        <Col md={6}>
          <h5>Send Telemetry</h5>
          <Form.Group className="mb-2">
            <Select
              options={devices}
              value={selectedDevice}
              onChange={(opt) => setSelectedDevice(opt)}
              placeholder="Select device..."
              isSearchable
            />
          </Form.Group>

          <Form.Group className="mb-2">
            <Form.Control value={metric} onChange={(e) => setMetric(e.target.value)} as="select">
              <option value="temperature">temperature</option>
              <option value="pressure">pressure</option>
              <option value="humidity">humidity</option>
              <option value="custom">custom (use input)</option>
            </Form.Control>
          </Form.Group>

          <Form.Group className="mb-2">
            <Form.Control
              placeholder="value"
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          </Form.Group>

          <div style={{ display: "flex", gap: 8 }}>
            <Button onClick={sendTelemetry}>Send</Button>
            <Button variant="outline-secondary" onClick={() => {
              setValue("");
            }}>Clear</Button>
          </div>
        </Col>


      </Row>

      <Row>
        <Col>
          <TelemetryHistory deviceId={selectedDevice?.value} metric={metric} reloadKey={historyReloadKey} onChanged={() => setHistoryReloadKey(k => k + 1)} />
        </Col>
      </Row>
    </Container>
  );
}
