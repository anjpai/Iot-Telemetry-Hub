package com.example.telemetryservice.repo;

import com.example.telemetryservice.model.Telemetry;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TelemetryRepository extends MongoRepository<Telemetry, String> {
    List<Telemetry> findByDeviceId(String deviceId);
    List<Telemetry> findByDeviceIdAndMetric(String deviceId, String metric);
    void deleteByDeviceId(String deviceId);
}
