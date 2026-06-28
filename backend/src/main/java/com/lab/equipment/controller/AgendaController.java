package com.lab.equipment.controller;

import com.lab.equipment.model.Equipment;
import com.lab.equipment.repository.EquipmentRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/agenda")
@RequiredArgsConstructor
@Tag(name = "Agenda", description = "Calendario de calibraciones y verificaciones pendientes")
@CrossOrigin(origins = "http://localhost:4200")
public class AgendaController {

    private final EquipmentRepository equipmentRepository;

    /**
     * Devuelve todo lo que toca HOY (calibraciones + verificaciones)
     */
    @GetMapping("/hoy")
    @Operation(summary = "Calibraciones y verificaciones que tocan hoy")
    public ResponseEntity<Map<String, Object>> getAgendaHoy() {
        LocalDate hoy = LocalDate.now();
        return ResponseEntity.ok(buildAgendaResponse(hoy, hoy));
    }

    /**
     * Devuelve agenda de la semana actual (7 días)
     */
    @GetMapping("/semana")
    @Operation(summary = "Agenda de la semana actual")
    public ResponseEntity<Map<String, Object>> getAgendaSemana() {
        LocalDate hoy = LocalDate.now();
        return ResponseEntity.ok(buildAgendaResponse(hoy, hoy.plusDays(7)));
    }

    /**
     * Devuelve agenda del mes actual (30 días)
     */
    @GetMapping("/mes")
    @Operation(summary = "Agenda del mes actual")
    public ResponseEntity<Map<String, Object>> getAgendaMes() {
        LocalDate hoy = LocalDate.now();
        return ResponseEntity.ok(buildAgendaResponse(hoy, hoy.plusDays(30)));
    }

    /**
     * Agenda personalizada en rango de fechas
     */
    @GetMapping("/rango")
    @Operation(summary = "Agenda en rango de fechas personalizado")
    public ResponseEntity<Map<String, Object>> getAgendaRango(
            @RequestParam String desde,
            @RequestParam String hasta) {
        LocalDate fechaDesde = LocalDate.parse(desde);
        LocalDate fechaHasta = LocalDate.parse(hasta);
        return ResponseEntity.ok(buildAgendaResponse(fechaDesde, fechaHasta));
    }

    private Map<String, Object> buildAgendaResponse(LocalDate desde, LocalDate hasta) {
        List<Equipment> activos = equipmentRepository.findAll().stream()
            .filter(e -> e.getEstado() == Equipment.EstadoEquipo.ACTIVO)
            .collect(Collectors.toList());

        List<Map<String, Object>> calibracionesPendientes = activos.stream()
            .filter(e -> Boolean.TRUE.equals(e.getSeCalibraConFrecuencia())
                    && e.getProximaCalibracion() != null
                    && !e.getProximaCalibracion().isAfter(hasta))
            .map(e -> buildTareaItem(e, "CALIBRACION", e.getProximaCalibracion()))
            .sorted(Comparator.comparing(m -> (LocalDate) m.get("fechaPrevista")))
            .collect(Collectors.toList());

        List<Map<String, Object>> verificacionesPendientes = activos.stream()
            .filter(e -> Boolean.TRUE.equals(e.getSeVerificaConFrecuencia())
                    && e.getProximaVerificacion() != null
                    && !e.getProximaVerificacion().isAfter(hasta))
            .map(e -> buildTareaItem(e, "VERIFICACION", e.getProximaVerificacion()))
            .sorted(Comparator.comparing(m -> (LocalDate) m.get("fechaPrevista")))
            .collect(Collectors.toList());

        // Vencidas (anteriores a hoy)
        List<Map<String, Object>> vencidas = activos.stream()
            .filter(e -> (Boolean.TRUE.equals(e.getSeCalibraConFrecuencia())
                    && e.getProximaCalibracion() != null
                    && e.getProximaCalibracion().isBefore(desde))
                ||
                    (Boolean.TRUE.equals(e.getSeVerificaConFrecuencia())
                    && e.getProximaVerificacion() != null
                    && e.getProximaVerificacion().isBefore(desde))
            )
            .map(e -> buildTareaItem(e, "MIXTO",
                e.getProximaCalibracion() != null ? e.getProximaCalibracion() : e.getProximaVerificacion()))
            .collect(Collectors.toList());

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("desde", desde.toString());
        result.put("hasta", hasta.toString());
        result.put("generadoEn", LocalDate.now().toString());
        result.put("totalTareas", calibracionesPendientes.size() + verificacionesPendientes.size());
        result.put("calibracionesPendientes", calibracionesPendientes);
        result.put("verificacionesPendientes", verificacionesPendientes);
        result.put("tareasVencidas", vencidas);
        return result;
    }

    private Map<String, Object> buildTareaItem(Equipment e, String tipo, LocalDate fecha) {
        long dias = LocalDate.now().until(fecha).getDays();
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("equipoId",     e.getId());
        item.put("codigo",       e.getNumeroRegistro());
        item.put("nombre",       e.getNombre());
        item.put("marca",        e.getMarca());
        item.put("ubicacion",    e.getUbicacion());
        item.put("tipo",         tipo);
        item.put("fechaPrevista", fecha);
        item.put("diasRestantes", dias);
        item.put("urgencia",     dias < 0 ? "VENCIDA" : dias == 0 ? "HOY"
                                 : dias <= 7 ? "ESTA_SEMANA" : dias <= 30 ? "ESTE_MES" : "PROXIMO_MES");
        return item;
    }
}
