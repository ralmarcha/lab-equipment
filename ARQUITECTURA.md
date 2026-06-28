# 🔬 Sistema de Control de Equipos de Laboratorio

## Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| Backend | Spring Boot 3.x + Java 17 |
| Frontend | Angular 17 + Angular Material |
| Base de datos | PostgreSQL |
| Autenticación | Spring Security + JWT |
| Documentación API | Swagger / OpenAPI 3 |

---

## Estructura del Proyecto

```
lab-equipment/
├── backend/                          # Spring Boot
│   ├── src/main/java/com/lab/
│   │   ├── config/
│   │   │   ├── SecurityConfig.java
│   │   │   └── SwaggerConfig.java
│   │   ├── controller/
│   │   │   ├── EquipmentController.java
│   │   │   ├── IncidenceController.java
│   │   │   └── DocumentController.java
│   │   ├── model/
│   │   │   ├── Equipment.java
│   │   │   ├── Incidence.java
│   │   │   ├── CalibrationRecord.java
│   │   │   └── Document.java
│   │   ├── repository/
│   │   ├── service/
│   │   │   └── AlertService.java    # Alertas próxima calibración
│   │   └── dto/
│   └── src/main/resources/
│       └── application.yml
│
└── frontend/                         # Angular
    └── src/app/
        ├── core/
        │   ├── models/
        │   ├── services/
        │   └── interceptors/
        ├── features/
        │   ├── equipment/
        │   │   ├── equipment-list/
        │   │   ├── equipment-form/
        │   │   └── equipment-detail/
        │   ├── incidences/
        │   ├── calibrations/
        │   └── dashboard/
        └── shared/
```

---

## Modelo de Datos

### Equipment (Equipo)
```
- id (UUID)
- codigo (String, único)
- nombre (String)
- numeroSerie (String)
- modelo (String)
- marca (String)
- fechaRecepcion (LocalDate)
- estado (ACTIVO, BAJA, EN_REPARACION)
- calibracion:
    - seCalibraFrecuencia (Boolean)
    - frecuenciaCalibración (Integer) — días
    - ultimaCalibración (LocalDate)
    - proximaCalibración (LocalDate) — calculado automáticamente
- verificacion:
    - seVerificaFrecuencia (Boolean)
    - frecuenciaVerificacion (Integer) — días
    - ultimaVerificacion (LocalDate)
    - proximaVerificacion (LocalDate) — calculado
- incidencias (List<Incidence>)
- documentos (List<Document>)
```

### Incidence (Incidencia)
```
- id
- equipo (FK)
- fecha (LocalDateTime)
- tipo (AVERIA, MANTENIMIENTO, CALIBRACIÓN, OBSERVACION)
- descripcion (Text)
- resuelta (Boolean)
- fechaResolucion (LocalDateTime)
- usuario (String)
```

### Document (Documento)
```
- id
- equipo (FK)
- nombre (String)
- tipo (PROCEDIMIENTO_ENSAYO, PROCEDIMIENTO_CALIBRACION, NORMA, OTRO)
- url (String)          — enlace externo
- archivoPath (String)  — o archivo subido
- fechaSubida (LocalDate)
```

### CalibrationRecord (Histórico de Calibraciones)
```
- id
- equipo (FK)
- fecha (LocalDate)
- resultado (CONFORME, NO_CONFORME)
- certificadoUrl (String)
- observaciones (Text)
- realizadoPor (String)
```

---

## Endpoints API REST

### Equipos
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | /api/equipos | Listar todos (paginado, filtros) |
| GET | /api/equipos/{id} | Detalle completo |
| POST | /api/equipos | Crear equipo |
| PUT | /api/equipos/{id} | Actualizar |
| DELETE | /api/equipos/{id} | Dar de baja |
| GET | /api/equipos/alertas | Equipos con calibración próxima |

### Incidencias
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | /api/equipos/{id}/incidencias | Historial |
| POST | /api/equipos/{id}/incidencias | Añadir incidencia |
| PUT | /api/incidencias/{id} | Actualizar / resolver |

### Calibraciones
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | /api/equipos/{id}/calibraciones | Historial calibraciones |
| POST | /api/equipos/{id}/calibraciones | Registrar calibración |

### Documentos
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | /api/equipos/{id}/documentos | Listar docs del equipo |
| POST | /api/equipos/{id}/documentos | Añadir enlace/doc |
| DELETE | /api/documentos/{id} | Eliminar doc |

---

## Sistema de Alertas

El `AlertService` ejecuta un **@Scheduled** cada día a las 8:00 AM:
- Calcula: `proximaCalibración = ultimaCalibración + frecuenciaCalibración`
- Si `proximaCalibración - hoy <= umbral (ej. 30 días)` → genera alerta
- El dashboard muestra un badge con el número de equipos en alerta
- Colores: 🔴 <7 días, 🟡 7-30 días, 🟢 OK

---

## Pantallas Angular

1. **Dashboard** — Resumen: total equipos, alertas calibración, últimas incidencias
2. **Listado de Equipos** — Tabla con filtros, búsqueda, badges de estado
3. **Ficha de Equipo** — Vista completa con tabs: Info | Incidencias | Calibraciones | Documentos
4. **Formulario de Equipo** — Alta / edición
5. **Modal de Incidencia** — Añadir o resolver incidencia
6. **Modal de Calibración** — Registrar nueva calibración

---

## Cómo ejecutar

### Backend
```bash
cd backend
./mvnw spring-boot:run
# API disponible en http://localhost:8080
# Swagger: http://localhost:8080/swagger-ui.html
```

### Frontend
```bash
cd frontend
npm install
ng serve
# App en http://localhost:4200
```

### Base de datos
```bash
docker run --name lab-db -e POSTGRES_DB=labequipment \
  -e POSTGRES_USER=lab -e POSTGRES_PASSWORD=lab123 \
  -p 5432:5432 -d postgres:15
```
