package com.lab.equipment.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

// =========================================================
// Registro histórico de calibraciones
// =========================================================
@Entity
@Table(name = "calibraciones")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CalibrationRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "equipo_id", nullable = false)
    private Equipment equipo;

    private LocalDate fechaCalibracion;

    @Enumerated(EnumType.STRING)
    private ResultadoCalibracion resultado;

    private String realizadoPor;          // empresa/persona calibradora
    private String numeroCertificado;
    private String certificadoUrl;        // enlace al certificado PDF

    @Column(columnDefinition = "TEXT")
    private String observaciones;

    public enum ResultadoCalibracion {
        CONFORME, NO_CONFORME, PENDIENTE_EVALUACION
    }
}
