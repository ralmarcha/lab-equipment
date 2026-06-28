package com.lab.equipment.controller;

import com.lab.equipment.dto.BajaEquipoRequest;
import com.lab.equipment.model.Equipment;
import com.lab.equipment.service.EquipmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/equipos")
@RequiredArgsConstructor
@Tag(name = "Equipos", description = "Gestión de equipos de laboratorio")
@CrossOrigin(origins = "http://localhost:4200")
public class EquipmentController {

    private final EquipmentService equipmentService;

    @GetMapping
    @Operation(summary = "Listar todos los equipos (incluye bajas, para trazabilidad)")
    public ResponseEntity<List<Equipment>> findAll() {
        return ResponseEntity.ok(equipmentService.findAll());
    }

    @GetMapping("/activos")
    @Operation(summary = "Listar solo equipos activos")
    public ResponseEntity<List<Equipment>> findActivos() {
        return ResponseEntity.ok(equipmentService.findActivos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Equipment> findById(@PathVariable Long id) {
        return ResponseEntity.ok(equipmentService.findById(id));
    }

    @GetMapping("/registro/{numero}")
    @Operation(summary = "Buscar por número de registro (EQ-0001)")
    public ResponseEntity<Equipment> findByNumeroRegistro(@PathVariable String numero) {
        return ResponseEntity.ok(equipmentService.findByNumeroRegistro(numero));
    }

    @PostMapping
    @Operation(summary = "Crear equipo — el número correlativo se asigna automáticamente")
    public ResponseEntity<Equipment> create(@RequestBody Equipment equipment) {
        return ResponseEntity.ok(equipmentService.create(equipment));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Equipment> update(@PathVariable Long id, @RequestBody Equipment equipment) {
        return ResponseEntity.ok(equipmentService.update(id, equipment));
    }

    /**
     * Baja del equipo: cambia estado y registra motivo.
     * NO elimina el equipo ni su histórico.
     */
    @PutMapping("/{id}/baja")
    @Operation(summary = "Dar de baja un equipo (conserva histórico)")
    public ResponseEntity<Equipment> darDeBaja(@PathVariable Long id,
                                               @RequestBody BajaEquipoRequest request) {
        return ResponseEntity.ok(equipmentService.darDeBaja(id, request));
    }

    @GetMapping("/alertas/calibracion")
    public ResponseEntity<Map<String, Object>> getAlertasCalibracion() {
        return ResponseEntity.ok(Map.of(
            "proximasCalibraciones", equipmentService.getEquiposConAlertaCalibracion(),
            "calibracionesVencidas", equipmentService.getEquiposCalibVencida(),
            "totalAlertas", equipmentService.getEquiposConAlertaCalibracion().size()
                          + equipmentService.getEquiposCalibVencida().size()
        ));
    }
}
