package com.lab.equipment.model;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.LocalDateTime;

@Entity
@Table(name = "incidencias")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Incidence {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "equipo_id", nullable = false)
    private Equipment equipo;

    @Column(nullable = false)
    private LocalDateTime fecha;

    @Enumerated(EnumType.STRING)
    private TipoIncidencia tipo;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String descripcion;

    @Builder.Default
    private Boolean resuelta = false;

    private LocalDateTime fechaResolucion;
    private String resolucion;
    private String registradaPor;
    private String documentoUrl;

    public enum TipoIncidencia {
        AVERIA, MANTENIMIENTO, OBSERVACION, CALIBRACION, VERIFICACION, OTRO
    }
}