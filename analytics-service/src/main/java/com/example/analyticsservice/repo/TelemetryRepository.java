package com.example.analyticsservice.repo;

import com.example.analyticsservice.model.Telemetry;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface TelemetryRepository extends MongoRepository<Telemetry, String> {
    List<Telemetry> findByDeviceId(String deviceId);
    List<Telemetry> findByDeviceIdAndMetric(String deviceId, String metric);
}
