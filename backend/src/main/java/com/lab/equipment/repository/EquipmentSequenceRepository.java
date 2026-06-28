package com.lab.equipment.repository;

import com.lab.equipment.model.EquipmentSequence;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import jakarta.persistence.LockModeType;
import java.util.Optional;

public interface EquipmentSequenceRepository extends JpaRepository<EquipmentSequence, Long> {

    /**
     * Bloqueo pesimista para evitar que dos peticiones simultáneas
     * generen el mismo número correlativo.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM EquipmentSequence s WHERE s.id = 1")
    Optional<EquipmentSequence> findForUpdate();
}
