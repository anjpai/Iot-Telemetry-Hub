package com.example.telemetryservice.controller;

import com.example.telemetryservice.model.Telemetry;
import com.example.telemetryservice.repo.TelemetryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

/**
 * Telemetry REST controller
 */
@RestController
@RequestMapping("/telemetry")
//@CrossOrigin(origins = "*")
public class TelemetryController {

    @Autowired
    private TelemetryRepository telemetryRepository;

    // get all telemetry for device (optionally filter by metric via query param)
    @GetMapping("/device/{deviceId}")
    public ResponseEntity<List<Telemetry>> getByDevice(@PathVariable String deviceId,
                                                       @RequestParam(required = false) String metric) {
        List<Telemetry> list;
        if (metric != null && !metric.isEmpty()) {
            list = telemetryRepository.findByDeviceIdAndMetric(deviceId, metric);
        } else {
            list = telemetryRepository.findByDeviceId(deviceId);
        }
        return ResponseEntity.ok(list);
    }

    // create telemetry
    @PostMapping
    public ResponseEntity<Telemetry> create(@RequestBody Map<String, Object> payload) {
        // expected: deviceId, metric, value, ts (optional)
        String deviceId = payload.get("deviceId") == null ? null : payload.get("deviceId").toString();
        String metric = payload.get("metric") == null ? null : payload.get("metric").toString();

        Double value = null;
        Object valObj = payload.get("value");
        if (valObj instanceof Number) {
            value = ((Number) valObj).doubleValue();
        } else if (valObj instanceof String) {
            try { value = Double.parseDouble((String) valObj); } catch (Exception ignored) {}
        }

        // parse timestamp (support ISO-8601 string, epoch millis number or string)
        Date ts = new Date();
        Object tsObj = payload.get("ts");
        if (tsObj != null) {
            try {
                if (tsObj instanceof Number) {
                    ts = new Date(((Number) tsObj).longValue());
                } else {
                    String s = tsObj.toString();
                    // try ISO-8601 first
                    try {
                        Instant inst = Instant.parse(s);
                        ts = Date.from(inst);
                    } catch (Exception exIso) {
                        // fallback to long millis string
                        try {
                            long millis = Long.parseLong(s);
                            ts = new Date(millis);
                        } catch (Exception ignored) { /* keep now */ }
                    }
                }
            } catch (Exception ignored) { /* keep now */ }
        }

        Telemetry t = new Telemetry(deviceId, metric, value, ts);
        Telemetry saved = telemetryRepository.save(t);
        return ResponseEntity.ok(saved);
    }

    // update telemetry by id
    @PutMapping("/{id}")
    public ResponseEntity<Telemetry> update(@PathVariable String id, @RequestBody Map<String, Object> payload) {
        Optional<Telemetry> opt = telemetryRepository.findById(id);
        if (!opt.isPresent()) return ResponseEntity.notFound().build();
        Telemetry t = opt.get();
        if (payload.get("metric") != null) t.setMetric(payload.get("metric").toString());
        if (payload.get("value") != null) {
            try {
                t.setValue(Double.parseDouble(payload.get("value").toString()));
            } catch (Exception ignored) {}
        }
        telemetryRepository.save(t);
        return ResponseEntity.ok(t);
    }

    // delete telemetry by id
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        if (!telemetryRepository.existsById(id)) return ResponseEntity.notFound().build();
        telemetryRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // delete all telemetry for a device (used by device-service when cascade)
    @DeleteMapping("/device/{deviceId}")
    public ResponseEntity<Void> deleteForDevice(@PathVariable String deviceId) {
        telemetryRepository.deleteByDeviceId(deviceId);
        return ResponseEntity.noContent().build();
    }
}
