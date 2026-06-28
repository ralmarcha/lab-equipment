package com.lab.equipment.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "documentos")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Document {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "equipo_id", nullable = false)
    private Equipment equipo;

    private String nombre;
    private String descripcion;

    @Enumerated(EnumType.STRING)
    private TipoDocumento tipo;

    private String url;             // enlace externo (SharePoint, Google Drive, etc.)
    private String archivoPath;     // si se sube al servidor
    private LocalDate fechaSubida;
    private String version;

    public enum TipoDocumento {
        PROCEDIMIENTO_ENSAYO,
        PROCEDIMIENTO_CALIBRACION,
        NORMA_ENSAYO,
        CERTIFICADO_CALIBRACION,
        MANUAL_FABRICANTE,
        OTRO
    }
}
