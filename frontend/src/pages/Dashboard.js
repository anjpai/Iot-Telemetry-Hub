// src/pages/Dashboard.jsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import TelemetryCharts from '../components/TelemetryCharts'; // adjust path if your components folder is elsewhere
import { Container, Row, Col, Form, Spinner, Alert } from 'react-bootstrap';

const API = ''; // keep empty to use "proxy" from package.json in development

export default function Dashboard() {
  const [devices, setDevices] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState(null); // full device object
  const [metric, setMetric] = useState('temperature'); // default metric
  const [history, setHistory] = useState([]); // full telemetry objects
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  // load device list
  useEffect(() => {
    (async () => {
      try {
        setErr('');
        const res = await axios.get(API + '/devices');
        const list = Array.isArray(res.data) ? res.data : [];
        setDevices(list);
        // pick first device by default
        if (list.length > 0 && !selectedDevice) {
          setSelectedDevice(list[0]);
        }
      } catch (e) {
        console.error('load devices error', e);
        setErr('Failed to load devices. Check backend / gateway.');
      }
    })();
  }, []); // run once

  // whenever selectedDevice or metric changes, load telemetry
  useEffect(() => {
    if (!selectedDevice) {
      setHistory([]);
      return;
    }
    loadTelemetryForDevice(selectedDevice, metric);
  }, [selectedDevice, metric]);

  // helper: get id from device object (works with id or _id)
  const deviceIdOf = (d) => {
    if (!d) return '';
    return d.id || d._id || d.deviceId || d._id?.$oid || '';
  };

  async function loadTelemetryForDevice(device, metricFilter = '') {
    const id = deviceIdOf(device);
    if (!id) {
      setHistory([]);
      return;
    }
    setLoading(true);
    setErr('');
    try {
      const url = API + '/telemetry/device/' + encodeURIComponent(id) + (metricFilter ? ('?metric=' + encodeURIComponent(metricFilter)) : '');
      const res = await axios.get(url);
      const list = Array.isArray(res.data) ? res.data : [];
      // normalize timestamps (some entries might use ts, timestamp or _id timestamp)
      const normalized = list.map(item => {
        const ts = item.ts || item.timestamp || ((item._id && item._id.timestamp) ? new Date(item._id.timestamp) : item.ts);
        return { ...item, ts: ts };
      });
      // sort ascending by ts (so chart draws left->right oldest->newest)
      normalized.sort((a, b) => {
        const ta = new Date(a.ts || a.timestamp || 0).getTime();
        const tb = new Date(b.ts || b.timestamp || 0).getTime();
        return ta - tb;
      });
      setHistory(normalized);
    } catch (e) {
      console.error('load telemetry error', e);
      setErr('Failed to load telemetry for device. Check backend / gateway / CORS.');
      setHistory([]);
    } finally {
      setLoading(false);
    }
  }

  // UI handlers
  const onDeviceChange = (e) => {
    const id = e.target.value;
    const dev = devices.find(d => (d.id || d._id || '').toString() === id.toString());
    setSelectedDevice(dev || null);
  };

  const onMetricChange = (e) => {
    setMetric(e.target.value);
    // effect hook will reload telemetry for selectedDevice
  };

  return (
    <Container fluid className="py-4">
      <Row>
        <Col>
          <h3>IOT Telemetry Dashboard</h3>
        </Col>
      </Row>

      <Row className="align-items-center gy-3">
        <Col md={6}>
          <Form.Group>
            <Form.Label>Device</Form.Label>
            <Form.Select value={deviceIdOf(selectedDevice)} onChange={onDeviceChange}>
              <option value="">-- select device --</option>
              {devices.map(d => (
                <option key={deviceIdOf(d)} value={deviceIdOf(d)}>
                  {d.name || (d.type ? `${d.type}` : 'device')} {d.location ? `(${d.location})` : ''}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          <Form.Group className="mt-2">
            <Form.Label>Metric</Form.Label>
            <Form.Select value={metric} onChange={onMetricChange}>
              <option value="temperature">temperature</option>
              <option value="pressure">pressure</option>
              <option value="humidity">humidity</option>
              <option value="">all (no filter)</option>
            </Form.Select>
          </Form.Group>

          {err && <Alert variant="danger" className="mt-3">{err}</Alert>}
          {loading && <div className="mt-3"><Spinner animation="border" size="sm" /> Loading telemetry...</div>}
        </Col>

        <Col md={6}>
          <TelemetryCharts history={history} metric={metric} />
        </Col>
      </Row>

      <Row className="mt-4">
        <Col>
          <h5>Telemetry History</h5>
          {history.length === 0 && !loading && <div className="text-muted">No telemetry to show for the selected device/metric.</div>}
          {history.length > 0 &&
            <table className="table table-striped">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Metric</th>
                  <th>Value</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {history.slice().reverse().map((h, idx) => (
                  <tr key={idx}>
                    <td>{ new Date(h.ts || h.timestamp || Date.now()).toLocaleString() }</td>
                    <td>{h.metric}</td>
                    <td>{h.value}</td>
                    <td>
                      {/* Edit/Delete buttons: implement click handlers or modals in your TelemetryEditModal component */}
                      <button className="btn btn-sm btn-outline-primary me-2" onClick={() => {
                        // placeholder: open edit modal for h._id or h.id
                        alert('Edit not implemented in this view. Use Edit button in Telemetry list component if implemented.');
                      }}>Edit</button>
                      <button className="btn btn-sm btn-outline-danger" onClick={async () => {
                        // quick delete action
                        const idToDelete = h.id || h._id;
                        if (!idToDelete) return alert('no id for this telemetry');
                        if (!window.confirm('Delete this telemetry?')) return;
                        try {
                          await axios.delete(API + '/telemetry/' + encodeURIComponent(idToDelete));
                          // reload
                          loadTelemetryForDevice(selectedDevice, metric);
                        } catch (e) {
                          console.error(e);
                          alert('Delete failed');
                        }
                      }}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          }
        </Col>
      </Row>
    </Container>
  );
}
