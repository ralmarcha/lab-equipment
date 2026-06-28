package com.lab.equipment.controller;

import com.lab.equipment.model.CalibrationRecord;
import com.lab.equipment.model.Equipment;
import com.lab.equipment.repository.CalibrationRepository;
import com.lab.equipment.repository.EquipmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200")
public class CalibrationController {

    private final CalibrationRepository calibrationRepository;
    private final EquipmentRepository equipmentRepository;

    @GetMapping("/equipos/{id}/calibraciones")
    public ResponseEntity<List<CalibrationRecord>> getCalibraciones(@PathVariable Long id) {
        return ResponseEntity.ok(calibrationRepository.findByEquipoIdOrderByFechaCalibracionDesc(id));
    }

    @PostMapping("/equipos/{id}/calibraciones")
    public ResponseEntity<CalibrationRecord> addCalibracion(@PathVariable Long id,
                                                             @RequestBody CalibrationRecord record) {
        Equipment equipo = equipmentRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Equipo no encontrado"));
        record.setEquipo(equipo);
        equipo.setUltimaCalibracion(record.getFechaCalibracion());
        equipmentRepository.save(equipo);
        return ResponseEntity.ok(calibrationRepository.save(record));
    }
}