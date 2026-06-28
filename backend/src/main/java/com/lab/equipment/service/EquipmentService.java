package com.lab.equipment.service;

import com.lab.equipment.dto.BajaEquipoRequest;
import com.lab.equipment.model.*;
import com.lab.equipment.repository.EquipmentRepository;
import com.lab.equipment.repository.EquipmentSequenceRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class EquipmentService {

    private final EquipmentRepository        equipmentRepository;
    private final EquipmentSequenceRepository sequenceRepository;

    private static final int UMBRAL_ALERTA_DIAS  = 30;
    private static final int UMBRAL_CRITICO_DIAS = 7;

    // ── Número correlativo ────────────────────────────────────

    /**
     * Genera el siguiente número de registro en formato EQ-XXXX.
     * Usa bloqueo pesimista para ser seguro ante peticiones concurrentes.
     */
    @Transactional
    public String generarNumeroRegistro() {
        EquipmentSequence seq = sequenceRepository.findForUpdate()
            .orElseGet(() -> {
                EquipmentSequence nuevo = new EquipmentSequence();
                nuevo.setId(1L);
                nuevo.setUltimoNumero(0L);
                return nuevo;
            });
        long siguiente = seq.getUltimoNumero() + 1;
        seq.setUltimoNumero(siguiente);
        sequenceRepository.save(seq);
        return String.format("EQ-%04d", siguiente);   // EQ-0001, EQ-0042, EQ-1000...
    }

    // ── CRUD ─────────────────────────────────────────────────

    public List<Equipment> findAll() {
        return equipmentRepository.findAll();
    }

    /** Solo activos (excluye bajas del listado operativo) */
    public List<Equipment> findActivos() {
        return equipmentRepository.findByEstado(Equipment.EstadoEquipo.ACTIVO);
    }

    public Equipment findById(Long id) {
        return equipmentRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Equipo no encontrado: " + id));
    }

    public Equipment findByNumeroRegistro(String numero) {
        return equipmentRepository.findByNumeroRegistro(numero)
            .orElseThrow(() -> new RuntimeException("Equipo no encontrado: " + numero));
    }

    @Transactional
    public Equipment create(Equipment equipment) {
        // El número de registro lo genera siempre el backend, nunca el frontend
        equipment.setNumeroRegistro(generarNumeroRegistro());
        return equipmentRepository.save(equipment);
    }

    @Transactional
    public Equipment update(Long id, Equipment updated) {
        Equipment existing = findById(id);
        // El numeroRegistro es inmutable (updatable = false en la entidad)
        existing.setNombre(updated.getNombre());
        existing.setNumeroSerie(updated.getNumeroSerie());
        existing.setModelo(updated.getModelo());
        existing.setMarca(updated.getMarca());
        existing.setUbicacion(updated.getUbicacion());
        existing.setObservaciones(updated.getObservaciones());
        existing.setEstado(updated.getEstado());
        existing.setSeCalibraConFrecuencia(updated.getSeCalibraConFrecuencia());
        existing.setFrecuenciaCalibacionDias(updated.getFrecuenciaCalibacionDias());
        existing.setUltimaCalibracion(updated.getUltimaCalibracion());
        existing.setSeVerificaConFrecuencia(updated.getSeVerificaConFrecuencia());
        existing.setFrecuenciaVerificacionDias(updated.getFrecuenciaVerificacionDias());
        existing.setUltimaVerificacion(updated.getUltimaVerificacion());
        return equipmentRepository.save(existing);
    }

    /**
     * Da de baja un equipo: cambia estado, registra motivo y fecha.
     * NUNCA elimina el equipo ni su histórico.
     */
    @Transactional
    public Equipment darDeBaja(Long id, BajaEquipoRequest request) {
        Equipment eq = findById(id);
        if (eq.getEstado() == Equipment.EstadoEquipo.BAJA) {
            throw new IllegalStateException("El equipo ya está dado de baja");
        }
        eq.setEstado(Equipment.EstadoEquipo.BAJA);
        eq.setFechaBaja(request.getFechaBaja() != null ? request.getFechaBaja() : LocalDate.now());
        eq.setMotivoBaja(request.getMotivoBaja() != null
            ? Equipment.MotivoBaja.valueOf(request.getMotivoBaja().name()) : null);
        eq.setDescripcionBaja(request.getDescripcion());
        eq.setEquipoSustituto(request.getEquipoSustituto());

        // Registrar en histórico de incidencias
        Incidence incBaja = new Incidence();
        incBaja.setEquipo(eq);
        incBaja.setFecha(LocalDateTime.now());
        incBaja.setTipo(Incidence.TipoIncidencia.OTRO);
        incBaja.setDescripcion("BAJA DEL EQUIPO — Motivo: " + request.getMotivoBaja()
            + ". " + request.getDescripcion()
            + (request.getEquipoSustituto() != null
               ? " | Sustituido por: " + request.getEquipoSustituto() : ""));
        incBaja.setResuelta(true);
        incBaja.setFechaResolucion(LocalDateTime.now());
        incBaja.setRegistradaPor("Sistema");
        eq.getIncidencias().add(incBaja);

        return equipmentRepository.save(eq);
    }

    // ── Alertas ───────────────────────────────────────────────

    public List<Equipment> getEquiposConAlertaCalibracion() {
        LocalDate hoy = LocalDate.now();
        return equipmentRepository
            .findBySeCalibraConFrecuenciaTrueAndProximaCalibracionBetween(hoy, hoy.plusDays(UMBRAL_ALERTA_DIAS));
    }

    public List<Equipment> getEquiposCalibVencida() {
        return equipmentRepository
            .findBySeCalibraConFrecuenciaTrueAndProximaCalibracionBefore(LocalDate.now());
    }

    public long getDiasParaCalibracion(Equipment equipment) {
        if (equipment.getProximaCalibracion() == null) return Long.MAX_VALUE;
        return ChronoUnit.DAYS.between(LocalDate.now(), equipment.getProximaCalibracion());
    }

    public NivelAlerta getNivelAlertaCalibracion(Equipment equipment) {
        long dias = getDiasParaCalibracion(equipment);
        if (dias < 0)                    return NivelAlerta.VENCIDO;
        if (dias <= UMBRAL_CRITICO_DIAS) return NivelAlerta.CRITICO;
        if (dias <= UMBRAL_ALERTA_DIAS)  return NivelAlerta.AVISO;
        return NivelAlerta.OK;
    }

    @Scheduled(cron = "0 0 8 * * *")
    public void checkAlertasDiarias() {
        List<Equipment> alertas  = getEquiposConAlertaCalibracion();
        List<Equipment> vencidos = getEquiposCalibVencida();
        log.warn("=== ALERTAS CALIBRACIÓN: {} próximas, {} vencidas ===", alertas.size(), vencidos.size());
        vencidos.forEach(e -> log.error("VENCIDO → [{}] {} - Vencida: {}",
            e.getNumeroRegistro(), e.getNombre(), e.getProximaCalibracion()));
        alertas.forEach(e  -> log.warn("ALERTA  → [{}] {} - Próxima: {} ({} días)",
            e.getNumeroRegistro(), e.getNombre(), e.getProximaCalibracion(), getDiasParaCalibracion(e)));
    }

    public enum NivelAlerta { OK, AVISO, CRITICO, VENCIDO }
}
