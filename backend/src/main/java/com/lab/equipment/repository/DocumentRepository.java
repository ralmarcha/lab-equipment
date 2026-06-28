package com.lab.equipment.repository;

import com.lab.equipment.model.Document;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DocumentRepository extends JpaRepository<Document, Long> {
    List<Document> findByEquipoId(Long equipoId);
}