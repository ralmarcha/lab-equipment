-- ============================================================
-- Script de inicialización MySQL para Lab Equipment Control
-- Ejecutar solo la primera vez o en entorno limpio.
-- En desarrollo, Spring Boot con ddl-auto=update crea las
-- tablas automáticamente. Este script es útil para producción.
-- ============================================================

CREATE DATABASE IF NOT EXISTS labequipment
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'lab'@'%' IDENTIFIED BY 'lab123';
GRANT ALL PRIVILEGES ON labequipment.* TO 'lab'@'%';
FLUSH PRIVILEGES;

USE labequipment;

-- Secuencia de numeración correlativa
-- Spring Boot la crea, pero aquí la inicializamos explícitamente:
INSERT IGNORE INTO equipment_sequence (id, ultimo_numero) VALUES (1, 0);
