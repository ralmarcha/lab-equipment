# 🔬 Lab Equipment Control
### Sistema de Gestión de Equipos de Laboratorio · ISO 17025

> Aplicación web full-stack para el control, trazabilidad y mantenimiento del parque de equipos de laboratorio, diseñada siguiendo los requisitos de la norma **ISO/IEC 17025:2017**.

---

## 🎯 ¿Qué problema resuelve?

Los laboratorios de ensayo y calibración acreditados bajo ISO 17025 están obligados a mantener un control exhaustivo de sus equipos: calibraciones, verificaciones, incidencias, documentación técnica y trazabilidad histórica. En la mayoría de laboratorios este control se lleva en hojas Excel dispersas, con el riesgo de perder información, olvidar fechas de calibración o no tener trazabilidad ante una auditoría.

**Lab Equipment Control** centraliza toda esta gestión en una aplicación web moderna, accesible desde cualquier navegador dentro de la red del laboratorio.

---

## ✨ Funcionalidades principales

### 📋 Registro de Equipos
- Alta con número de registro correlativo automático (**EQ-0001**, EQ-0002...) que **nunca se reutiliza**, garantizando trazabilidad permanente
- Campos completos: código, nombre, número de serie, modelo, marca, fecha de recepción, ubicación
- Los equipos dados de baja conservan todo su histórico (nunca se borran)
- Motivo de baja registrado: fallo irreparable, sustitución, fin de vida útil, venta...

### ⚙️ Control de Calibraciones y Verificaciones
- Configuración de frecuencia de calibración y verificación por equipo
- Cálculo automático de la próxima fecha al registrar una calibración
- Histórico completo de todas las calibraciones con resultado (conforme/no conforme), empresa calibradora y enlace al certificado
- Sistema de alertas semáforo:
  - 🟢 **OK** — calibración al día
  - 🟡 **Aviso** — vence en menos de 30 días
  - 🟠 **Crítico** — vence en menos de 7 días
  - 🔴 **Vencida** — calibración caducada

### 📅 Agenda de Calibraciones
- Vista por día / semana / mes de todas las calibraciones y verificaciones pendientes
- Agrupación por fecha con indicación visual de urgencia
- Acceso directo a la ficha del equipo desde la agenda

### 📝 Historial de Incidencias
- Registro de averías, mantenimientos, observaciones y acciones correctivas
- Estado abierta/resuelta con descripción de la resolución
- Enlace a documentos de reparación o informes técnicos
- Trazabilidad completa: quién registró, cuándo, cómo se resolvió

### 📄 Gestión Documental
- Enlace a procedimientos de ensayo, procedimientos de calibración, normas aplicables y manuales de fabricante
- Compatible con cualquier sistema documental: SharePoint, Google Drive, servidor de red interno

### 🏷️ Impresión de Etiquetas
- Etiqueta de identificación con código, nombre, marca, serie y ubicación
- Etiqueta de estado de calibración con semáforo visual y fecha de validez
- Tres tamaños: 40×25mm, 70×40mm, 100×60mm
- Impresión directa desde el navegador

---

## 🛠️ Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | Angular 17 + Angular Material |
| Backend | Spring Boot 3.2 + Java 17 |
| Base de datos | MySQL 8 |
| API | REST + JSON |
| Documentación API | Swagger / OpenAPI 3 |

---

## 🏗️ Arquitectura

```
┌─────────────────────────────────────┐
│         Angular 17 (SPA)            │
│   Puerto 4200 · Red local           │
└──────────────┬──────────────────────┘
               │ HTTP REST
┌──────────────▼──────────────────────┐
│      Spring Boot 3.2 (API REST)     │
│   Puerto 8080 · Java 17             │
└──────────────┬──────────────────────┘
               │ JPA / Hibernate
┌──────────────▼──────────────────────┐
│           MySQL 8                   │
│   Puerto 3306                       │
└─────────────────────────────────────┘
```

Diseñado para **despliegue en red local** del laboratorio: un servidor interno (mini PC o servidor reciclado) sirve la aplicación a todos los puestos sin necesidad de internet ni coste de hosting mensual.

---

## 🚀 Instalación y ejecución

### Requisitos
- Java 17+
- Node.js 18+ y npm
- MySQL 8
- Angular CLI (`npm install -g @angular/cli`)

### Base de datos
```sql
CREATE DATABASE labequipment CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'lab'@'localhost' IDENTIFIED BY 'lab123';
GRANT ALL PRIVILEGES ON labequipment.* TO 'lab'@'localhost';
```

### Backend
```bash
cd backend
./mvnw spring-boot:run
# API: http://localhost:8080
# Swagger: http://localhost:8080/swagger-ui.html
```

### Frontend
```bash
cd frontend
npm install
ng serve
# App: http://localhost:4200
```

---

## 🗺️ Roadmap — Mejoras futuras planificadas

Estas mejoras están diseñadas para completar el cumplimiento de **ISO/IEC 17025:2017**:

### 🔴 Alta prioridad
- [ ] **Etiqueta "Fuera de Uso"** — identificación física obligatoria por norma para equipos no aptos (calibración vencida, en reparación, baja)
- [ ] **Exportación a PDF/Excel** — lista semanal de calibraciones y verificaciones pendientes para el responsable de laboratorio
- [ ] **Plan de calibración por tipo de equipo** — plantillas reutilizables (ej: todas las balanzas → calibración externa anual + verificación diaria con pesa patrón)
- [ ] **Autenticación y roles** — admin / técnico / solo lectura con Spring Security + JWT

### 🟡 Media prioridad
- [ ] **Criterios de aceptación** — límites de error máximo por equipo; no conforme automático si se superan
- [ ] **Trazabilidad de patrones** — registro del patrón utilizado en cada calibración y su certificado de trazabilidad al SI
- [ ] **Acciones correctivas** — seguimiento de no conformidades vinculadas a equipos
- [ ] **Control de patrones internos** — pesas patrón, soluciones patrón, termómetros de referencia...
- [ ] **Notificaciones por email** — aviso automático al responsable cuando se aproxima una calibración
- [ ] **Informe de estado del parque** — resumen ejecutivo para auditorías: % calibrados, % en alerta, % fuera de uso

### 🟢 Mejoras adicionales
- [ ] **Mantenimiento preventivo** — plan de mantenimiento periódico separado de incidencias
- [ ] **Historial de ubicaciones** — trazabilidad de movimientos del equipo entre salas
- [ ] **Subida de archivos** — adjuntar PDFs/fotos directamente (certificados, fotos de averías)
- [ ] **Validación de registros** — campo "Validado por" con fecha para cumplimiento de firma de registros
- [ ] **Dashboard con KPIs** — gráficos de evolución del estado del parque
- [ ] **API pública** — integración con LIMS u otros sistemas de gestión del laboratorio
- [ ] **Módulo de SaaS** — versión multi-laboratorio para consultorías

---

## 👩‍💻 Sobre el proyecto

Este proyecto nace de la experiencia real en laboratorios de ensayo y calibración bajo acreditación ISO 17025. Combina conocimiento del sector analítico con desarrollo full-stack moderno.

**Tecnologías demostradas:**
- Arquitectura REST con Spring Boot y JPA/Hibernate
- Frontend reactivo con Angular 17, componentes standalone y Angular Material
- Gestión de base de datos relacional con MySQL
- Diseño orientado a requisitos normativos reales (ISO 17025)
- UX pensada para usuarios técnicos de laboratorio

---

## 📬 Contacto

Si estás interesado en este proyecto para tu laboratorio o consultoría, no dudes en contactar.

> *Proyecto en desarrollo activo — contributions y feedback bienvenidos.*
