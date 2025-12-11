package com.example.apigateway.config;

import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RouteConfig {
    @Bean
    public RouteLocator gatewayRoutes(RouteLocatorBuilder builder) {
        return builder.routes()
            .route("device-service", r -> r.path("/devices/**").uri("lb://device-service"))
            .route("telemetry-service", r -> r.path("/telemetry/**").uri("lb://telemetry-service"))
            .route("analytics-service", r -> r.path("/analytics/**").uri("lb://analytics-service"))
            .build();
    }
}
