package com.lab.equipment.model;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.LocalDate;

@Entity
@Table(name = "calibraciones")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CalibrationRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "equipo_id", nullable = false)
    private Equipment equipo;

    private LocalDate fechaCalibracion;

    @Enumerated(EnumType.STRING)
    private ResultadoCalibracion resultado;

    private String realizadoPor;
    private String numeroCertificado;
    private String certificadoUrl;

    @Column(columnDefinition = "TEXT")
    private String observaciones;

    public enum ResultadoCalibracion {
        CONFORME, NO_CONFORME, PENDIENTE_EVALUACION
    }
}