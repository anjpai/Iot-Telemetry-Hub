package com.example.analyticsservice.repo;

import com.example.analyticsservice.model.TelemetryStats;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface TelemetryStatsRepository extends MongoRepository<TelemetryStats, String> {
    List<TelemetryStats> findByDeviceIdAndMetricOrderByWindowStartDesc(String deviceId, String metric);
}
