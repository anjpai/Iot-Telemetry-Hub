package com.example.integrationtestservice.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cloud.client.discovery.DiscoveryClient;
import org.springframework.web.client.RestTemplate;
import java.util.*;

@RestController
@RequestMapping("/test")
public class IntegrationTestController {

 @Autowired
 private DiscoveryClient discoveryClient;

 @Autowired
 private RestTemplate restTemplate;

 @GetMapping("/eureka")
 public List<String> services() {
  return discoveryClient.getServices();
 }

 @GetMapping("/health")
 public Map<String, String> health() {
  Map<String, String> map = new HashMap<>();
  map.put("device-service", restTemplate.getForObject("http://device-service/actuator/health", String.class));
  map.put("analytics-service", restTemplate.getForObject("http://analytics-service/actuator/health", String.class));
  return map;
 }
}
