package com.lab.equipment.controller;

import com.lab.equipment.model.Incidence;
import com.lab.equipment.model.Equipment;
import com.lab.equipment.repository.EquipmentRepository;
import com.lab.equipment.repository.IncidenceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200")
public class IncidenceController {

    private final IncidenceRepository incidenceRepository;
    private final EquipmentRepository equipmentRepository;

    @GetMapping("/equipos/{id}/incidencias")
    public ResponseEntity<List<Incidence>> getIncidencias(@PathVariable Long id) {
        return ResponseEntity.ok(incidenceRepository.findByEquipoIdOrderByFechaDesc(id));
    }

    @PostMapping("/equipos/{id}/incidencias")
    public ResponseEntity<Incidence> addIncidencia(@PathVariable Long id,
                                                    @RequestBody Incidence incidencia) {
        Equipment equipo = equipmentRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Equipo no encontrado"));
        incidencia.setEquipo(equipo);
        if (incidencia.getFecha() == null) incidencia.setFecha(LocalDateTime.now());
        return ResponseEntity.ok(incidenceRepository.save(incidencia));
    }

    @PutMapping("/incidencias/{id}")
public ResponseEntity<Incidence> updateIncidencia(@PathVariable Long id,
                                                   @RequestBody Incidence updated) {
    Incidence existing = incidenceRepository.findById(id)
        .orElseThrow(() -> new RuntimeException("Incidencia no encontrada"));
    existing.setTipo(updated.getTipo());
    existing.setDescripcion(updated.getDescripcion());
    existing.setRegistradaPor(updated.getRegistradaPor());
    existing.setDocumentoUrl(updated.getDocumentoUrl());
    existing.setResuelta(updated.getResuelta());
    existing.setResolucion(updated.getResolucion());
    if (updated.getFecha() != null) existing.setFecha(updated.getFecha());
    if (updated.getResuelta() != null && updated.getResuelta()) {
        existing.setFechaResolucion(updated.getFechaResolucion() != null
            ? updated.getFechaResolucion() : LocalDateTime.now());
    }
    return ResponseEntity.ok(incidenceRepository.save(existing));
}
}