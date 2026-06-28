import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { EquipmentService } from '../../../core/service/equipment.service';
import { Incidence } from '../../../core/model/equipment.model';

@Component({
  selector: 'app-edit-incidence-dialog',
  template: `
    <h2 mat-dialog-title>
      <mat-icon>edit</mat-icon>
      Editar Incidencia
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
          <textarea matInput formControlName="descripcion" rows="3"></textarea>
          <mat-error>Campo obligatorio</mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Fecha</mat-label>
          <input matInput [matDatepicker]="picker" formControlName="fecha" />
          <mat-datepicker-toggle
            matIconSuffix
            [for]="picker"
          ></mat-datepicker-toggle>
          <mat-datepicker #picker></mat-datepicker>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Registrada por *</mat-label>
          <input matInput formControlName="registradaPor" />
          <mat-error>Campo obligatorio</mat-error>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Enlace documento (reparación, informe...)</mat-label>
          <input
            matInput
            formControlName="documentoUrl"
            placeholder="https://..."
          />
          <mat-icon matSuffix>link</mat-icon>
        </mat-form-field>

        <mat-slide-toggle formControlName="resuelta" color="primary">
          Incidencia resuelta
        </mat-slide-toggle>

        <mat-form-field
          appearance="outline"
          *ngIf="form.get('resuelta')?.value"
        >
          <mat-label>Resolución</mat-label>
          <textarea matInput formControlName="resolucion" rows="2"></textarea>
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
        {{ guardando ? 'Guardando...' : 'Guardar cambios' }}
      </button>
    </mat-dialog-actions>
  `,
})
export class EditIncidenceDialogComponent {
  form: FormGroup;
  guardando = false;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<EditIncidenceDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { incidencia: Incidence },
    private equipmentService: EquipmentService,
  ) {
    this.form = this.fb.group({
      tipo: [data.incidencia.tipo, Validators.required],
      descripcion: [data.incidencia.descripcion, Validators.required],
      fecha: [
        data.incidencia.fecha ? new Date(data.incidencia.fecha) : new Date(),
      ],
      registradaPor: [data.incidencia.registradaPor, Validators.required],
      documentoUrl: [data.incidencia.documentoUrl || ''],
      resuelta: [data.incidencia.resuelta || false],
      resolucion: [data.incidencia.resolucion || ''],
    });
  }

  guardar(): void {
    if (this.form.invalid) return;
    this.guardando = true;
    this.equipmentService
      .updateIncidencia(this.data.incidencia.id!, {
        ...this.data.incidencia,
        tipo: this.form.value.tipo,
        descripcion: this.form.value.descripcion,
        fecha:
          this.form.value.fecha instanceof Date
            ? this.form.value.fecha.toISOString()
            : this.form.value.fecha,
        registradaPor: this.form.value.registradaPor,
        resuelta: this.form.value.resuelta,
        resolucion: this.form.value.resolucion,
        documentoUrl: this.form.value.documentoUrl,

        fechaResolucion: this.form.value.resuelta
          ? new Date().toISOString()
          : undefined,
      })
      .subscribe({
        next: () => this.dialogRef.close(true),
        error: () => {
          this.guardando = false;
        },
      });
  }
}
