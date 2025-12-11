package com.example.analyticsservice.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.*;
import java.util.stream.DoubleStream;

@RestController
@RequestMapping("/analytics")
@CrossOrigin(origins = "*")
public class AnalyticsController {

    // call via gateway (recommended) or use telemetry service port directly
    @Value("${telemetry.service.base:http://localhost:8080}") // default to gateway at 8080
    private String telemetryBase;

    private final RestTemplate rt = new RestTemplate();

    // summary for a device+metric (last N items)
    @GetMapping("/device/{deviceId}/summary")
    public ResponseEntity<Map<String,Object>> deviceSummary(
            @PathVariable String deviceId,
            @RequestParam(required = false) String metric,
            @RequestParam(required = false, defaultValue = "100") int limit) {

        String url = telemetryBase + "/telemetry/device/" + deviceId + (metric != null ? "?metric=" + metric : "");
        // telemetry API usually returns list; if your gateway used discovery, endpoint might be via gateway: /telemetry/device/...
        List<Map<String,Object>> items = Arrays.asList(rt.getForObject(url, Map[].class));

        // take last 'limit' entries
        List<Double> values = new ArrayList<>();
        Collections.reverse(items); // ensure chronological if telemetry returns newest-first
        for (int i = 0; i < Math.min(limit, items.size()); i++) {
            Map m = items.get(i);
            Object v = m.get("value");
            if (v instanceof Number) values.add(((Number) v).doubleValue());
            else if (v instanceof String) {
                try { values.add(Double.parseDouble((String)v)); } catch (Exception ignored) {}
            }
        }

        Map<String,Object> out = new HashMap<>();
        out.put("count", values.size());
        if (values.isEmpty()) {
            out.put("avg", null);
            out.put("min", null);
            out.put("max", null);
            out.put("std", null);
            out.put("anomalies", Collections.emptyList());
        } else {
            double[] arr = values.stream().mapToDouble(Double::doubleValue).toArray();
            double avg = DoubleStream.of(arr).average().orElse(0);
            double min = DoubleStream.of(arr).min().orElse(0);
            double max = DoubleStream.of(arr).max().orElse(0);
            double std = Math.sqrt(DoubleStream.of(arr).map(d -> (d - avg)*(d - avg)).sum() / arr.length);

            // simple anomaly rule: value outside mean ± 2*std
            double low = avg - 2*std;
            double high = avg + 2*std;
            List<Map<String,Object>> anomalies = new ArrayList<>();
            for (int i=0;i<values.size();i++) {
                double v = values.get(i);
                if (v < low || v > high) {
                    Map<String,Object> a = new HashMap<>();
                    a.put("index", i);
                    a.put("value", v);
                    anomalies.add(a);
                }
            }

            out.put("avg", avg);
            out.put("min", min);
            out.put("max", max);
            out.put("std", std);
            out.put("anomalies", anomalies);

            // include raw series (labels & values) for charting
            List<Map<String,Object>> series = new ArrayList<>();
            for (int i=0;i<values.size();i++) {
                Map<String,Object> p = new HashMap<>();
                p.put("index", i);
                p.put("value", values.get(i));
                series.add(p);
            }
            out.put("series", series);
        }

        return ResponseEntity.ok(out);
    }

    // global summary (aggregate across all devices) — optional
    @GetMapping("/global/summary")
    public ResponseEntity<Map<String,Object>> globalSummary(@RequestParam(required=false) String metric) {
        // naive implementation: you can iterate known devices and call deviceSummary for each
        Map<String,Object> m = new HashMap<>();
        m.put("notes", "Implement per-project. For now call device summary per device.");
        return ResponseEntity.ok(m);
    }
}
