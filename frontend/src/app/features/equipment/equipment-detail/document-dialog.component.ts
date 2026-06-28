import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { EquipmentService } from '../../../core/service/equipment.service';

@Component({
  selector: 'app-document-dialog',
  template: `
    <h2 mat-dialog-title>
      <mat-icon>folder</mat-icon>
      Añadir Documento
    </h2>
    <mat-dialog-content>
      <form
        [formGroup]="form"
        style="display:flex; flex-direction:column; gap:12px; min-width:400px; padding-top:8px;"
      >
        <mat-form-field appearance="outline">
          <mat-label>Nombre *</mat-label>
          <input
            matInput
            formControlName="nombre"
            placeholder="Procedimiento de ensayo PE-001"
          />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Tipo *</mat-label>
          <mat-select formControlName="tipo">
            <mat-option value="PROCEDIMIENTO_ENSAYO"
              >Procedimiento de Ensayo</mat-option
            >
            <mat-option value="PROCEDIMIENTO_CALIBRACION"
              >Procedimiento de Calibración</mat-option
            >
            <mat-option value="NORMA_ENSAYO">Norma de Ensayo</mat-option>
            <mat-option value="CERTIFICADO_CALIBRACION"
              >Certificado de Calibración</mat-option
            >
            <mat-option value="MANUAL_FABRICANTE"
              >Manual del Fabricante</mat-option
            >
            <mat-option value="OTRO">Otro</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Enlace al documento *</mat-label>
          <input matInput formControlName="url" placeholder="https://..." />
          <mat-icon matSuffix>link</mat-icon>
          <mat-hint>SharePoint, Google Drive, servidor documental...</mat-hint>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Versión</mat-label>
          <input matInput formControlName="version" placeholder="v1.0" />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Descripción</mat-label>
          <textarea matInput formControlName="descripcion" rows="2"></textarea>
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
export class DocumentDialogComponent {
  form: FormGroup;
  guardando = false;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<DocumentDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { equipoId: string },
    private equipmentService: EquipmentService,
  ) {
    this.form = this.fb.group({
      nombre: ['', Validators.required],
      tipo: ['PROCEDIMIENTO_ENSAYO', Validators.required],
      url: ['', Validators.required],
      version: [''],
      descripcion: [''],
    });
  }

  guardar(): void {
    if (this.form.invalid) return;
    this.guardando = true;
    this.equipmentService
      .addDocumento(this.data.equipoId, {
        nombre: this.form.value.nombre,
        tipo: this.form.value.tipo,
        url: this.form.value.url,
        version: this.form.value.version,
        descripcion: this.form.value.descripcion,
      })
      .subscribe({
        next: () => this.dialogRef.close(true),
        error: () => {
          this.guardando = false;
        },
      });
  }
}
