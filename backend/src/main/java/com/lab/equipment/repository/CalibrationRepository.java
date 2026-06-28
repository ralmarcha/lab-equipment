package com.lab.equipment.repository;

import com.lab.equipment.model.CalibrationRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CalibrationRepository extends JpaRepository<CalibrationRecord, Long> {
    List<CalibrationRecord> findByEquipoIdOrderByFechaCalibracionDesc(Long equipoId);
}