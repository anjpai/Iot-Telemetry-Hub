# IoT Telemetry Hub (Skeleton)

This archive contains the projects required for the IoT Telemetry Hub.

MongoDB Atlas: replace <username>, <password>, and <cluster-url> in application.yml files.

DB names used:
- device-service -> iot_devices_db (collection: devices)
- telemetry-service -> iot_telemetry_db (collection: telemetry)
- analytics-service -> iot_analytics_db (collection: analytics)

Run each Spring Boot service with `mvn spring-boot:run` inside its folder. Build frontend with `npm install` and `npm start` inside frontend.

Java:                17
Spring Boot:         3.2.x
Spring Cloud:        2023.x (Eureka + Gateway compatible release)
Maven:               3.9.x

Microservices:
  - API Gateway:     Spring Cloud Gateway 3.x
  - Eureka Server:   Spring Cloud Netflix Eureka Server 3.x
  - Device Service:  Spring Web + Eureka Client 3.2.x
  - Analytics Service: Spring Web + Eureka Client 3.2.x
  - Telemetry Service: Spring Web + Eureka Client 3.2.x

Frontend:
  Node.js:           18.x
  npm:               9.x (comes with Node 18)
  React:             18.x
  react-router-dom:  6.x
  axios:             1.x
  recharts:          2.x

Build Tools:
  Maven Compiler:    Uses Java 17
  React Build Tool:  Create React App (CRA)

System Requirements:
  OS:                Windows 10/11 or Linux
  RAM:               8 GB minimum
