// src/app/core/models/equipment.model.ts

export type EstadoEquipo = 'ACTIVO' | 'BAJA' | 'EN_REPARACION' | 'EN_CALIBRACION';
export type NivelAlerta = 'OK' | 'AVISO' | 'CRITICO' | 'VENCIDO';
export type TipoIncidencia = 'AVERIA' | 'MANTENIMIENTO' | 'OBSERVACION' | 'CALIBRACION' | 'VERIFICACION' | 'OTRO';
export type TipoDocumento = 'PROCEDIMIENTO_ENSAYO' | 'PROCEDIMIENTO_CALIBRACION' | 'NORMA_ENSAYO' | 'CERTIFICADO_CALIBRACION' | 'MANUAL_FABRICANTE' | 'OTRO';
export type ResultadoCalibracion = 'CONFORME' | 'NO_CONFORME' | 'PENDIENTE_EVALUACION';

export interface Equipment {
  id?: string;
  codigo: string;
  nombre: string;
  numeroSerie?: string;
  modelo?: string;
  marca?: string;
  fechaRecepcion?: string;
  ubicacion?: string;
  estado: EstadoEquipo;

  // Calibración
  seCalibraConFrecuencia?: boolean;
  frecuenciaCalibacionDias?: number;
  ultimaCalibracion?: string;
  proximaCalibracion?: string;

  // Verificación
  seVerificaConFrecuencia?: boolean;
  frecuenciaVerificacionDias?: number;
  ultimaVerificacion?: string;
  proximaVerificacion?: string;

  // Relaciones
  incidencias?: Incidence[];
  calibraciones?: CalibrationRecord[];
  documentos?: Document[];

  // Calculado en frontend
  nivelAlertaCalibracion?: NivelAlerta;
  diasParaCalibracion?: number;
}

export interface Incidence {
  id?: string;
  equipoId?: string;
  fecha: string;
  tipo: TipoIncidencia;
  descripcion: string;
  resuelta?: boolean;
  fechaResolucion?: string;
  resolucion?: string;
  registradaPor?: string;
}

export interface CalibrationRecord {
  id?: string;
  equipoId?: string;
  fechaCalibracion: string;
  resultado: ResultadoCalibracion;
  realizadoPor?: string;
  numeroCertificado?: string;
  certificadoUrl?: string;
  observaciones?: string;
}

export interface Document {
  id?: string;
  equipoId?: string;
  nombre: string;
  descripcion?: string;
  tipo: TipoDocumento;
  url?: string;
  version?: string;
  fechaSubida?: string;
}

export interface AlertaSummary {
  proximasCalibraciones: Equipment[];
  calibracionesVencidas: Equipment[];
  totalAlertas: number;
}
