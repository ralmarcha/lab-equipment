package com.lab.equipment.model;

import jakarta.persistence.*;
import lombok.Data;

/**
 * Tabla de un solo registro que mantiene el último número
 * correlativo asignado a un equipo.
 *
 * Usar una tabla separada (en lugar de AUTO_INCREMENT del equipo)
 * permite generar el código con prefijo antes de guardar el equipo,
 * y garantiza que aunque se borre un equipo el número no se reutilice.
 */
@Entity
@Table(name = "equipment_sequence")
@Data
public class EquipmentSequence {

    @Id
    private Long id = 1L;   // siempre hay exactamente un registro

    @Column(nullable = false)
    private Long ultimoNumero = 0L;
}
