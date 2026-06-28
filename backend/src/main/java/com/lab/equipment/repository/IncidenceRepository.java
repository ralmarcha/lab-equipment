package com.lab.equipment.repository;

import com.lab.equipment.model.Incidence;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface IncidenceRepository extends JpaRepository<Incidence, Long> {
    List<Incidence> findByEquipoIdOrderByFechaDesc(Long equipoId);
}