import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Equipment,
  Incidence,
  CalibrationRecord,
  Document,
  AlertaSummary,
} from '../model/equipment.model';

@Injectable({ providedIn: 'root' })
export class EquipmentService {
  private readonly API = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Equipment[]> {
    return this.http.get<Equipment[]>(`${this.API}/equipos`);
  }

  getById(id: string): Observable<Equipment> {
    return this.http.get<Equipment>(`${this.API}/equipos/${id}`);
  }

  create(equipment: Equipment): Observable<Equipment> {
    return this.http.post<Equipment>(`${this.API}/equipos`, equipment);
  }

  update(id: string, equipment: Equipment): Observable<Equipment> {
    return this.http.put<Equipment>(`${this.API}/equipos/${id}`, equipment);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API}/equipos/${id}`);
  }

  darDeBaja(id: string, request: any): Observable<Equipment> {
    return this.http.put<Equipment>(`${this.API}/equipos/${id}/baja`, request);
  }

  getAlertasCalibracion(): Observable<AlertaSummary> {
    return this.http.get<AlertaSummary>(
      `${this.API}/equipos/alertas/calibracion`,
    );
  }

  getIncidencias(equipoId: string): Observable<Incidence[]> {
    return this.http.get<Incidence[]>(
      `${this.API}/equipos/${equipoId}/incidencias`,
    );
  }

  addIncidencia(
    equipoId: string,
    incidencia: Incidence,
  ): Observable<Incidence> {
    return this.http.post<Incidence>(
      `${this.API}/equipos/${equipoId}/incidencias`,
      incidencia,
    );
  }

  getCalibraciones(equipoId: string): Observable<CalibrationRecord[]> {
    return this.http.get<CalibrationRecord[]>(
      `${this.API}/equipos/${equipoId}/calibraciones`,
    );
  }

  addCalibracion(
    equipoId: string,
    record: CalibrationRecord,
  ): Observable<CalibrationRecord> {
    return this.http.post<CalibrationRecord>(
      `${this.API}/equipos/${equipoId}/calibraciones`,
      record,
    );
  }

  getDocumentos(equipoId: string): Observable<Document[]> {
    return this.http.get<Document[]>(
      `${this.API}/equipos/${equipoId}/documentos`,
    );
  }

  addDocumento(equipoId: string, doc: Document): Observable<Document> {
    return this.http.post<Document>(
      `${this.API}/equipos/${equipoId}/documentos`,
      doc,
    );
  }

  deleteDocumento(docId: string): Observable<void> {
    return this.http.delete<void>(`${this.API}/documentos/${docId}`);
  }

  calcularNivelAlerta(
    equipment: Equipment,
  ): 'OK' | 'AVISO' | 'CRITICO' | 'VENCIDO' {
    if (!equipment.proximaCalibracion || !equipment.seCalibraConFrecuencia)
      return 'OK';
    const dias = Math.ceil(
      (new Date(equipment.proximaCalibracion).getTime() - Date.now()) /
        86400000,
    );
    if (dias < 0) return 'VENCIDO';
    if (dias <= 7) return 'CRITICO';
    if (dias <= 30) return 'AVISO';
    return 'OK';
  }

  getDiasRestantes(equipment: Equipment): number | null {
    if (!equipment.proximaCalibracion) return null;
    return Math.ceil(
      (new Date(equipment.proximaCalibracion).getTime() - Date.now()) /
        86400000,
    );
  }

  updateIncidencia(id: string, incidencia: Incidence): Observable<Incidence> {
    return this.http.put<Incidence>(
      `${this.API}/incidencias/${id}`,
      incidencia,
    );
  }
}
