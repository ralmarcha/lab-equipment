import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { EquipmentService } from '../../../core/service/equipment.service';
import { Incidence } from '../../../core/model/equipment.model';

@Component({
  selector: 'app-resolve-incidence-dialog',
  template: `
    <h2 mat-dialog-title>
      <mat-icon color="primary">check_circle</mat-icon>
      Resolver Incidencia
    </h2>
    <mat-dialog-content>
      <p style="color:#757575; margin-bottom:16px;">
        {{ data.incidencia.descripcion }}
      </p>
      <form
        [formGroup]="form"
        style="display:flex; flex-direction:column; gap:12px; min-width:400px;"
      >
        <mat-form-field appearance="outline">
          <mat-label>Descripción de la resolución *</mat-label>
          <textarea
            matInput
            formControlName="resolucion"
            rows="3"
            placeholder="Describe cómo se resolvió la incidencia..."
          ></textarea>
          <mat-error>Campo obligatorio</mat-error>
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button [mat-dialog-close]="null">Cancelar</button>
      <button
        mat-raised-button
        color="primary"
        (click)="resolver()"
        [disabled]="form.invalid || procesando"
      >
        <mat-icon>check</mat-icon>
        {{ procesando ? 'Guardando...' : 'Marcar como resuelta' }}
      </button>
    </mat-dialog-actions>
  `,
})
export class ResolveIncidenceDialogComponent {
  form: FormGroup;
  procesando = false;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<ResolveIncidenceDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { incidencia: Incidence },
    private equipmentService: EquipmentService,
  ) {
    this.form = this.fb.group({
      resolucion: ['', Validators.required],
    });
  }

  resolver(): void {
    if (this.form.invalid) return;
    this.procesando = true;
    this.equipmentService
      .updateIncidencia(this.data.incidencia.id!, {
        ...this.data.incidencia,
        resuelta: true,
        resolucion: this.form.value.resolucion,
        fechaResolucion: new Date().toISOString(),
      })
      .subscribe({
        next: () => this.dialogRef.close(true),
        error: () => {
          this.procesando = false;
        },
      });
  }
}
