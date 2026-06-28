import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { EquipmentService } from '../../../core/service/equipment.service';

@Component({
  selector: 'app-incidence-dialog',
  template: `
    <h2 mat-dialog-title>
      <mat-icon color="warn">report_problem</mat-icon>
      Nueva Incidencia
    </h2>
    <mat-dialog-content>
      <form
        [formGroup]="form"
        style="display:flex; flex-direction:column; gap:12px; min-width:400px; padding-top:8px;"
      >
        <mat-form-field appearance="outline">
          <mat-label>Tipo *</mat-label>
          <mat-select formControlName="tipo">
            <mat-option value="AVERIA">Avería</mat-option>
            <mat-option value="MANTENIMIENTO">Mantenimiento</mat-option>
            <mat-option value="CALIBRACION">Calibración</mat-option>
            <mat-option value="VERIFICACION">Verificación</mat-option>
            <mat-option value="OBSERVACION">Observación</mat-option>
            <mat-option value="OTRO">Otro</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Descripción *</mat-label>
          <textarea
            matInput
            formControlName="descripcion"
            rows="3"
            placeholder="Describe la incidencia..."
          ></textarea>
          <mat-error>La descripción es obligatoria</mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Registrada por *</mat-label>
          <input
            matInput
            formControlName="registradaPor"
            placeholder="Nombre del técnico"
          />
          <mat-error>Campo obligatorio</mat-error>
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
export class IncidenceDialogComponent {
  form: FormGroup;
  guardando = false;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<IncidenceDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { equipoId: string },
    private equipmentService: EquipmentService,
  ) {
    this.form = this.fb.group({
      tipo: ['OBSERVACION', Validators.required],
      descripcion: ['', Validators.required],
      registradaPor: ['', Validators.required],
    });
  }

  guardar(): void {
    if (this.form.invalid) return;
    this.guardando = true;
    this.equipmentService
      .addIncidencia(this.data.equipoId, {
        fecha: new Date().toISOString(),
        tipo: this.form.value.tipo,
        descripcion: this.form.value.descripcion,
        registradaPor: this.form.value.registradaPor,
        resuelta: false,
      })
      .subscribe({
        next: () => this.dialogRef.close(true),
        error: () => {
          this.guardando = false;
        },
      });
  }
}
