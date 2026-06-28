package com.lab.equipment.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonIgnore;


@Entity
@Table(name = "equipos")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Equipment {

    /**
     * ID interno (PK autoincremental, solo para relaciones JPA).
     * No se expone como número de equipo.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Número de registro correlativo: EQ-0001, EQ-0002...
     * Se asigna automáticamente al crear y NUNCA se reutiliza ni se borra.
     * Es el identificador oficial del equipo en el laboratorio.
     */
    @Column(name = "numero_registro", unique = true, nullable = false, updatable = false)
    private String numeroRegistro;

    @Column(nullable = false)
    private String nombre;

    private String numeroSerie;
    private String modelo;
    private String marca;
    private LocalDate fechaRecepcion;
    private String ubicacion;

    @Column(columnDefinition = "TEXT")
    private String observaciones;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private EstadoEquipo estado = EstadoEquipo.ACTIVO;

    // Fecha y motivo de baja — quedan registrados permanentemente
    private LocalDate fechaBaja;
    @Enumerated(EnumType.STRING)
    private MotivoBaja motivoBaja;
    @Column(columnDefinition = "TEXT")
    private String descripcionBaja;
    private String equipoSustituto; // número de registro del equipo que lo reemplaza

    // ── Calibración ──────────────────────────────────────────
    private Boolean seCalibraConFrecuencia;
    private Integer frecuenciaCalibacionDias;
    private LocalDate ultimaCalibracion;
    private LocalDate proximaCalibracion;   // calculado en @PrePersist / @PreUpdate

    // ── Verificación ─────────────────────────────────────────
    private Boolean seVerificaConFrecuencia;
    private Integer frecuenciaVerificacionDias;
    private LocalDate ultimaVerificacion;
    private LocalDate proximaVerificacion;

    // ── Relaciones ───────────────────────────────────────────
    @JsonIgnore
    @OneToMany(mappedBy = "equipo", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @Builder.Default
    private List<Incidence> incidencias = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "equipo", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @Builder.Default
    private List<CalibrationRecord> calibraciones = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "equipo", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @Builder.Default
    private List<Document> documentos = new ArrayList<>();

    /** Recalcula próximas fechas antes de cada guardado */
    @PrePersist
    @PreUpdate
    public void calcularProximasFechas() {
        if (ultimaCalibracion != null && frecuenciaCalibacionDias != null) {
            this.proximaCalibracion = ultimaCalibracion.plusDays(frecuenciaCalibacionDias);
        }
        if (ultimaVerificacion != null && frecuenciaVerificacionDias != null) {
            this.proximaVerificacion = ultimaVerificacion.plusDays(frecuenciaVerificacionDias);
        }
    }

    public enum EstadoEquipo {
        ACTIVO, BAJA, EN_REPARACION, EN_CALIBRACION
    }

    public enum MotivoBaja {
        FALLO_IRREPARABLE, SUSTITUCION, FIN_VIDA_UTIL,
        OBSOLESCENCIA, VENTA, PERDIDA, OTRO
    }
}
