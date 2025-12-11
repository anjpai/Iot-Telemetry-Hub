package com.example.analyticsservice.service;

import com.example.analyticsservice.model.Telemetry;
import com.example.analyticsservice.model.TelemetryStats;
import com.example.analyticsservice.repo.TelemetryRepository;
import com.example.analyticsservice.repo.TelemetryStatsRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.*;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.DoubleStream;

@Service
public class AnalyticsService {

    @Autowired
    private TelemetryRepository telemetryRepository;

    @Autowired
    private TelemetryStatsRepository statsRepository;

    @Autowired
    private MongoTemplate mongoTemplate;

    // compute simple aggregate window using mongo aggregation
    public Optional<TelemetryStats> computeStatsWindow(String deviceId, String metric, Date from, Date to) {
        MatchOperation match = Aggregation.match(Criteria.where("deviceId").is(deviceId)
                .and("metric").is(metric)
                .and("ts").gte(from).lte(to));

        GroupOperation group = Aggregation.group("deviceId", "metric")
                .avg("value").as("avg")
                .min("value").as("min")
                .max("value").as("max")
                .count().as("count");

        Aggregation agg = Aggregation.newAggregation(match, group);
        AggregationResults<Map> result = mongoTemplate.aggregate(agg, "telemetry", Map.class);
        Map map = result.getUniqueMappedResult();
        if (map == null) return Optional.empty();

        TelemetryStats s = new TelemetryStats();
        s.setDeviceId(deviceId);
        s.setMetric(metric);
        s.setAvg(((Number)map.get("avg")).doubleValue());
        s.setMin(((Number)map.get("min")).doubleValue());
        s.setMax(((Number)map.get("max")).doubleValue());
        s.setCount(((Number)map.get("count")).longValue());
        s.setWindowStart(from);
        s.setWindowEnd(to);
        return Optional.of(s);
    }

    // simple z-score anomaly detector over last N points
    public List<Telemetry> findAnomalies(String deviceId, String metric, int lastN, double zThreshold) {
        List<Telemetry> all = telemetryRepository.findByDeviceIdAndMetric(deviceId, metric);
        if (all == null || all.isEmpty()) return Collections.emptyList();
        all.sort(Comparator.comparing(Telemetry::getTs));
        int start = Math.max(0, all.size() - lastN);
        List<Telemetry> window = all.subList(start, all.size());
        double[] vals = window.stream().mapToDouble(t -> t.getValue() == null ? 0.0 : t.getValue()).toArray();
        double mean = DoubleStream.of(vals).average().orElse(0.0);
        double sd = Math.sqrt(DoubleStream.of(vals).map(v -> (v - mean) * (v - mean)).average().orElse(0.0));
        List<Telemetry> anomalies = new ArrayList<>();
        for (Telemetry t : window) {
            double z = sd == 0 ? 0 : Math.abs((t.getValue() - mean) / sd);
            if (z >= zThreshold) anomalies.add(t);
        }
        return anomalies;
    }

    // scheduled: compute last hour stats for all device/metrics and store
    public void computeHourlyStatsAndStore() {
        Date now = new Date();
        Calendar cal = Calendar.getInstance();
        cal.setTime(now);
        cal.add(Calendar.HOUR_OF_DAY, -1);
        Date from = cal.getTime();
        Date to = now;

        // get distinct deviceIds
        List<String> deviceIds = mongoTemplate.query(Telemetry.class).distinct("deviceId").as(String.class).all();
        for (String deviceId : deviceIds) {
            List<String> metrics = mongoTemplate.query(Telemetry.class)
                    .distinct("metric").as(String.class)
                    .matching(org.springframework.data.mongodb.core.query.Query.query(Criteria.where("deviceId").is(deviceId)))
                    .all();
            for (String metric : metrics) {
                computeStatsWindow(deviceId, metric, from, to).ifPresent(statsRepository::save);
            }
        }
    }
}
