package com.example.deviceservice.controller;

import com.example.deviceservice.model.Device;
import com.example.deviceservice.repository.DeviceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.List;

@RestController
@RequestMapping("/devices")
//@CrossOrigin(origins = "*") // allow gateway/frontend - for dev you can relax
public class DeviceController {

    @Autowired
    private DeviceRepository deviceRepository;

    // If you want to cascade delete telemetry, call telemetry-service API on delete:
    private final String TELEMETRY_SERVICE_BASE = "http://localhost:8082"; // adjust if using gateway

    @GetMapping
    public List<Device> list() {
        return deviceRepository.findAll();
    }

    @PostMapping
    public Device create(@RequestBody Device d) {
        return deviceRepository.save(d);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Device> get(@PathVariable String id) {
        return deviceRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Device> update(@PathVariable String id, @RequestBody Device payload) {
        return deviceRepository.findById(id).map(existing -> {
            existing.setName(payload.getName());
            existing.setType(payload.getType());
            existing.setLocation(payload.getLocation());
            existing.setLastSeen(payload.getLastSeen());
            deviceRepository.save(existing);
            return ResponseEntity.ok(existing);
        }).orElse(ResponseEntity.notFound().build());
    }
    // inside com.example.deviceservice.controller.DeviceController



    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        if (!deviceRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        deviceRepository.deleteById(id);

        // cascade: delete telemetry for this device via telemetry service
        try {
            RestTemplate rt = new RestTemplate();
            rt.delete(TELEMETRY_SERVICE_BASE + "/telemetry/device/" + id);
        } catch (Exception ex) {
            // log but do not fail deletion
            ex.printStackTrace();
        }
        return ResponseEntity.noContent().build();
    }
}
