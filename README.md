# IoT Telemetry Hub (Skeleton)

This archive contains the projects required for the IoT Telemetry Hub.

MongoDB Atlas: replace <username>, <password>, and <cluster-url> in application.yml files.

DB names used:
- device-service -> iot_devices_db (collection: devices)
- telemetry-service -> iot_telemetry_db (collection: telemetry)
- analytics-service -> iot_analytics_db (collection: analytics)

Run each Spring Boot service with `mvn spring-boot:run` inside its folder. Build frontend with `npm install` and `npm start` inside frontend.
