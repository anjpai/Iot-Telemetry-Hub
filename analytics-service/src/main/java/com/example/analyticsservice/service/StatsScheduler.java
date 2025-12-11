package com.example.analyticsservice.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class StatsScheduler {

    @Autowired
    private AnalyticsService analyticsService;

    // for testing, run every 5 minutes (change to cron for hourly in production)
    @Scheduled(fixedRate = 5 * 60 * 1000)
    public void runPeriodicStats() {
        analyticsService.computeHourlyStatsAndStore();
    }
}
