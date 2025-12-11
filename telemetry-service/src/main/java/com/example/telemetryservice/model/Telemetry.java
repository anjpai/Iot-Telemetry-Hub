package com.example.telemetryservice.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.Date;

@Document(collection = "telemetry")
public class Telemetry {
    @Id
    private String id;
    private String deviceId;
    private String metric;   // e.g., temperature, humidity, pressure
    private Double value;
    private Date ts;

    public Telemetry() {}

    public Telemetry(String deviceId, String metric, Double value, Date ts) {
        this.deviceId = deviceId;
        this.metric = metric;
        this.value = value;
        this.ts = ts;
    }

    // getters & setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getDeviceId() { return deviceId; }
    public void setDeviceId(String deviceId) { this.deviceId = deviceId; }
    public String getMetric() { return metric; }
    public void setMetric(String metric) { this.metric = metric; }
    public Double getValue() { return value; }
    public void setValue(Double value) { this.value = value; }
    public Date getTs() { return ts; }
    public void setTs(Date ts) { this.ts = ts; }
}
