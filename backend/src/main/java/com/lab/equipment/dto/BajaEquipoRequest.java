package com.lab.equipment.dto;

import com.lab.equipment.model.Equipment;
import lombok.Data;
import java.time.LocalDate;

/**
 * DTO para registrar la baja de un equipo con motivo detallado.
 * Se recibe en el endpoint PUT /api/equipos/{id}/baja
 */
@Data
public class BajaEquipoRequest {

    private MotivoBaja motivoBaja;
    private String descripcion;
    private String equipoSustituto;  // código del equipo sustituto si aplica
    private LocalDate fechaBaja;

    public enum MotivoBaja {
        FALLO_IRREPARABLE,
        SUSTITUCION,
        FIN_VIDA_UTIL,
        OBSOLESCENCIA,
        VENTA,
        PERDIDA,
        OTRO
    }
}
