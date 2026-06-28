# 🔬 Lab Equipment Control

Sistema de control de equipos de laboratorio — Spring Boot 3 + Angular 17 + **MySQL**

---

## Base de datos: MySQL

### Opción A — Docker (recomendado para desarrollo)
```bash
docker run --name lab-mysql \
  -e MYSQL_DATABASE=labequipment \
  -e MYSQL_USER=lab \
  -e MYSQL_PASSWORD=lab123 \
  -e MYSQL_ROOT_PASSWORD=root123 \
  -p 3306:3306 \
  -d mysql:8.0
```

### Opción B — MySQL / MariaDB local
```sql
CREATE DATABASE labequipment CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'lab'@'localhost' IDENTIFIED BY 'lab123';
GRANT ALL PRIVILEGES ON labequipment.* TO 'lab'@'localhost';
FLUSH PRIVILEGES;
```

Spring Boot creará las tablas automáticamente al arrancar (`ddl-auto: update`).

---

## Backend (Spring Boot)
```bash
cd backend
./mvnw spring-boot:run
# API:     http://localhost:8080
# Swagger: http://localhost:8080/swagger-ui.html
```

## Frontend (Angular)
```bash
cd frontend
npm install
ng serve
# App: http://localhost:4200
```

---

## Numeración correlativa de equipos

El número de registro (EQ-0001, EQ-0002...) se genera **automáticamente** en el backend al crear cada equipo:
- El frontend NO envía el número — el backend lo asigna
- Se usa una tabla `equipment_sequence` con bloqueo pesimista para evitar duplicados en accesos concurrentes
- El número es **inmutable** (`updatable = false` en la entidad) — no puede cambiarse después
- Las bajas **nunca borran** el equipo: solo cambian el estado a `BAJA` y registran motivo + fecha
- El histórico (incidencias, calibraciones, documentos) se conserva para siempre

### Esquema de tablas MySQL generado automáticamente
```
equipos               — tabla principal de equipos
equipment_sequence    — secuencia de número correlativo (1 registro)
incidencias           — histórico de incidencias por equipo
calibraciones         — histórico de calibraciones
documentos            — documentos enlazados
```

---

## Endpoints principales

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | /api/equipos | Todos (incluye bajas) |
| GET | /api/equipos/activos | Solo activos |
| POST | /api/equipos | Crear (número auto) |
| PUT | /api/equipos/{id} | Actualizar |
| PUT | /api/equipos/{id}/baja | Dar de baja con motivo |
| GET | /api/equipos/registro/EQ-0001 | Buscar por número |
| GET | /api/agenda/hoy | Tareas de hoy |
| GET | /api/agenda/semana | Tareas de esta semana |
| GET | /api/agenda/mes | Tareas del mes |
