package com.example.analyticsservice.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.Date;

@Document(collection = "telemetry_stats")
public class TelemetryStats {
    @Id
    private String id;
    private String deviceId;
    private String metric;
    private Date windowStart;
    private Date windowEnd;
    private double avg;
    private double min;
    private double max;
    private long count;

    public TelemetryStats() {}

    // getters / setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getDeviceId() { return deviceId; }
    public void setDeviceId(String deviceId) { this.deviceId = deviceId; }

    public String getMetric() { return metric; }
    public void setMetric(String metric) { this.metric = metric; }

    public Date getWindowStart() { return windowStart; }
    public void setWindowStart(Date windowStart) { this.windowStart = windowStart; }

    public Date getWindowEnd() { return windowEnd; }
    public void setWindowEnd(Date windowEnd) { this.windowEnd = windowEnd; }

    public double getAvg() { return avg; }
    public void setAvg(double avg) { this.avg = avg; }

    public double getMin() { return min; }
    public void setMin(double min) { this.min = min; }

    public double getMax() { return max; }
    public void setMax(double max) { this.max = max; }

    public long getCount() { return count; }
    public void setCount(long count) { this.count = count; }
}
