package com.lab.equipment.repository;

import com.lab.equipment.model.Equipment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface EquipmentRepository extends JpaRepository<Equipment, Long> {

    Optional<Equipment> findByNumeroRegistro(String numeroRegistro);

    List<Equipment> findByEstado(Equipment.EstadoEquipo estado);

    List<Equipment> findBySeCalibraConFrecuenciaTrueAndProximaCalibracionBetween(
        LocalDate desde, LocalDate hasta);

    List<Equipment> findBySeCalibraConFrecuenciaTrueAndProximaCalibracionBefore(LocalDate fecha);

    @Query("SELECT e FROM Equipment e WHERE " +
           "LOWER(e.numeroRegistro) LIKE LOWER(CONCAT('%',:q,'%')) OR " +
           "LOWER(e.nombre)         LIKE LOWER(CONCAT('%',:q,'%')) OR " +
           "LOWER(e.marca)          LIKE LOWER(CONCAT('%',:q,'%')) OR " +
           "LOWER(e.numeroSerie)    LIKE LOWER(CONCAT('%',:q,'%'))")
    List<Equipment> buscar(String q);
}
