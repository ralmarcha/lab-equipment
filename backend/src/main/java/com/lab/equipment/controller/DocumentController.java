package com.lab.equipment.controller;

import com.lab.equipment.model.Document;
import com.lab.equipment.model.Equipment;
import com.lab.equipment.repository.DocumentRepository;
import com.lab.equipment.repository.EquipmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200")
public class DocumentController {

    private final DocumentRepository documentRepository;
    private final EquipmentRepository equipmentRepository;

    @GetMapping("/equipos/{id}/documentos")
    public ResponseEntity<List<Document>> getDocumentos(@PathVariable Long id) {
        return ResponseEntity.ok(documentRepository.findByEquipoId(id));
    }

    @PostMapping("/equipos/{id}/documentos")
    public ResponseEntity<Document> addDocumento(@PathVariable Long id,
                                                  @RequestBody Document doc) {
        Equipment equipo = equipmentRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Equipo no encontrado"));
        doc.setEquipo(equipo);
        if (doc.getFechaSubida() == null) doc.setFechaSubida(LocalDate.now());
        return ResponseEntity.ok(documentRepository.save(doc));
    }

    @DeleteMapping("/documentos/{id}")
    public ResponseEntity<Void> deleteDocumento(@PathVariable Long id) {
        documentRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}