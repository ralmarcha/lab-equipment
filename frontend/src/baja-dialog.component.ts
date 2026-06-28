// src/app/features/equipment/baja-dialog/baja-dialog.component.ts

import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { EquipmentService } from '../../../core/services/equipment.service';
import { Equipment } from '../../../core/models/equipment.model';

export interface BajaDialogData { equipo: Equipment; }

@Component({
  selector: 'app-baja-dialog',
  template: `
<h2 mat-dialog-title class="baja-title">
  <mat-icon color="warn">remove_circle</mat-icon>
  Dar de Baja: {{ data.equipo.nombre }}
</h2>
<mat-dialog-content>
  <p class="baja-warning">
    Esta acción marcará el equipo como <strong>BAJA</strong>. Quedará
    inactivo y no aparecerá en calibraciones/verificaciones pendientes.
    El histórico se conserva íntegro.
  </p>
  <form [formGroup]="form">
    <mat-form-field appearance="outline" class="full-width">
      <mat-label>Motivo de baja *</mat-label>
      <mat-select formControlName="motivoBaja">
        <mat-option value="FALLO_IRREPARABLE">Fallo irreparable</mat-option>
        <mat-option value="SUSTITUCION">Sustituido por otro equipo</mat-option>
        <mat-option value="FIN_VIDA_UTIL">Fin de vida útil</mat-option>
        <mat-option value="OBSOLESCENCIA">Obsolescencia tecnológica</mat-option>
        <mat-option value="VENTA">Venta / Transferencia</mat-option>
        <mat-option value="PERDIDA">Pérdida o robo</mat-option>
        <mat-option value="OTRO">Otro motivo</mat-option>
      </mat-select>
      <mat-error>Selecciona un motivo</mat-error>
    </mat-form-field>
    <mat-form-field appearance="outline" class="full-width"
        *ngIf="form.get('motivoBaja')?.value === 'SUSTITUCION'">
      <mat-label>Código del equipo sustituto</mat-label>
      <input matInput formControlName="equipoSustituto" placeholder="LAB-002">
      <mat-icon matSuffix>swap_horiz</mat-icon>
    </mat-form-field>
    <mat-form-field appearance="outline" class="full-width">
      <mat-label>Descripción detallada *</mat-label>
      <textarea matInput formControlName="descripcion" rows="3"
        placeholder="Describe el motivo de la baja..."></textarea>
      <mat-error>La descripción es obligatoria</mat-error>
    </mat-form-field>
    <mat-form-field appearance="outline" class="full-width">
      <mat-label>Fecha de baja</mat-label>
      <input matInput [matDatepicker]="pickerBaja" formControlName="fechaBaja">
      <mat-datepicker-toggle matIconSuffix [for]="pickerBaja"></mat-datepicker-toggle>
      <mat-datepicker #pickerBaja></mat-datepicker>
    </mat-form-field>
  </form>
</mat-dialog-content>
<mat-dialog-actions align="end">
  <button mat-button [mat-dialog-close]="null">Cancelar</button>
  <button mat-raised-button color="warn" (click)="confirmar()" [disabled]="form.invalid || procesando">
    <mat-icon>check</mat-icon>
    {{ procesando ? 'Procesando...' : 'Confirmar Baja' }}
  </button>
</mat-dialog-actions>
  `,
  styles: [`
    .baja-title { display:flex; align-items:center; gap:8px; }
    .baja-warning { background:#FFF3E0; padding:12px; border-radius:6px;
                    border-left:3px solid #FF9800; margin-bottom:20px; }
    .full-width { width:100%; margin-bottom:12px; }
    mat-dialog-content { min-width:400px; }
  `]
})
export class BajaDialogComponent {
  form: FormGroup;
  procesando = false;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<BajaDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: BajaDialogData,
    private equipmentService: EquipmentService
  ) {
    this.form = this.fb.group({
      motivoBaja:      ['', Validators.required],
      descripcion:     ['', Validators.required],
      equipoSustituto: [''],
      fechaBaja:       [new Date()],
    });
  }

  confirmar(): void {
    if (this.form.invalid) return;
    this.procesando = true;
    const equipoActualizado: Equipment = { ...this.data.equipo, estado: 'BAJA' };
    this.equipmentService.update(this.data.equipo.id!, equipoActualizado).subscribe({
      next: () => {
        this.equipmentService.addIncidencia(this.data.equipo.id!, {
          fecha: new Date().toISOString(),
          tipo: 'OTRO',
          descripcion: `BAJA DEL EQUIPO — Motivo: ${this.form.value.motivoBaja}. ${this.form.value.descripcion}`,
          resuelta: true,
          fechaResolucion: new Date().toISOString(),
          registradaPor: 'Sistema'
        }).subscribe();
        this.dialogRef.close(true);
      },
      error: () => { this.procesando = false; }
    });
  }
}
