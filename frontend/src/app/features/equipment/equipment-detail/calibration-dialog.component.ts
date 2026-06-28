import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { EquipmentService } from '../../../core/service/equipment.service';

@Component({
  selector: 'app-calibration-dialog',
  template: `
    <h2 mat-dialog-title>
      <mat-icon color="primary">tune</mat-icon>
      Registrar Calibración
    </h2>
    <mat-dialog-content>
      <form
        [formGroup]="form"
        style="display:flex; flex-direction:column; gap:12px; min-width:400px; padding-top:8px;"
      >
        <mat-form-field appearance="outline">
          <mat-label>Fecha de calibración *</mat-label>
          <input
            matInput
            [matDatepicker]="picker"
            formControlName="fechaCalibracion"
          />
          <mat-datepicker-toggle
            matIconSuffix
            [for]="picker"
          ></mat-datepicker-toggle>
          <mat-datepicker #picker></mat-datepicker>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Resultado *</mat-label>
          <mat-select formControlName="resultado">
            <mat-option value="CONFORME">Conforme</mat-option>
            <mat-option value="NO_CONFORME">No conforme</mat-option>
            <mat-option value="PENDIENTE_EVALUACION"
              >Pendiente evaluación</mat-option
            >
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Realizado por</mat-label>
          <input
            matInput
            formControlName="realizadoPor"
            placeholder="Empresa o técnico calibrador"
          />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Número de certificado</mat-label>
          <input matInput formControlName="numeroCertificado" />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Enlace al certificado</mat-label>
          <input
            matInput
            formControlName="certificadoUrl"
            placeholder="https://..."
          />
          <mat-icon matSuffix>link</mat-icon>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Observaciones</mat-label>
          <textarea
            matInput
            formControlName="observaciones"
            rows="2"
          ></textarea>
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button [mat-dialog-close]="null">Cancelar</button>
      <button
        mat-raised-button
        color="primary"
        (click)="guardar()"
        [disabled]="form.invalid || guardando"
      >
        <mat-icon>save</mat-icon>
        {{ guardando ? 'Guardando...' : 'Guardar' }}
      </button>
    </mat-dialog-actions>
  `,
})
export class CalibrationDialogComponent {
  form: FormGroup;
  guardando = false;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<CalibrationDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { equipoId: string },
    private equipmentService: EquipmentService,
  ) {
    this.form = this.fb.group({
      fechaCalibracion: [new Date(), Validators.required],
      resultado: ['CONFORME', Validators.required],
      realizadoPor: [''],
      numeroCertificado: [''],
      certificadoUrl: [''],
      observaciones: [''],
    });
  }

  guardar(): void {
    if (this.form.invalid) return;
    this.guardando = true;
    const fecha = this.form.value.fechaCalibracion;
    this.equipmentService
      .addCalibracion(this.data.equipoId, {
        fechaCalibracion:
          fecha instanceof Date ? fecha.toISOString().split('T')[0] : fecha,
        resultado: this.form.value.resultado,
        realizadoPor: this.form.value.realizadoPor,
        numeroCertificado: this.form.value.numeroCertificado,
        certificadoUrl: this.form.value.certificadoUrl,
        observaciones: this.form.value.observaciones,
      })
      .subscribe({
        next: () => this.dialogRef.close(true),
        error: () => {
          this.guardando = false;
        },
      });
  }
}
