// src/app/features/equipment/equipment-form/equipment-form.component.ts

import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Equipment } from '../../../core/models/equipment.model';
import { EquipmentService } from '../../../core/services/equipment.service';
import { BajaDialogComponent } from '../baja-dialog/baja-dialog.component';

@Component({
  selector: 'app-equipment-form',
  templateUrl: './equipment-form.component.html',
  styleUrls: ['./equipment-form.component.scss']
})
export class EquipmentFormComponent implements OnInit {

  form!: FormGroup;
  esEdicion = false;
  guardando = false;
  equipo?: Equipment;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private equipmentService: EquipmentService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.buildForm();
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.esEdicion = true;
      this.equipmentService.getById(id).subscribe(eq => {
        this.equipo = eq;
        this.form.patchValue(eq);
      });
    }
  }

  private buildForm(): void {
    this.form = this.fb.group({
      codigo:                    ['', Validators.required],
      nombre:                    ['', Validators.required],
      marca:                     [''],
      modelo:                    [''],
      numeroSerie:               [''],
      fechaRecepcion:            [null],
      ubicacion:                 [''],
      estado:                    ['ACTIVO', Validators.required],
      observaciones:             [''],
      seCalibraConFrecuencia:    [false],
      frecuenciaCalibacionDias:  [null],
      ultimaCalibracion:         [null],
      seVerificaConFrecuencia:   [false],
      frecuenciaVerificacionDias:[null],
      ultimaVerificacion:        [null],
    });
  }

  get proximaCalibracionCalculada(): Date | null {
    const ultima = this.form.get('ultimaCalibracion')?.value;
    const freq   = this.form.get('frecuenciaCalibacionDias')?.value;
    if (!ultima || !freq) return null;
    const d = new Date(ultima);
    d.setDate(d.getDate() + Number(freq));
    return d;
  }

  get proximaVerificacionCalculada(): Date | null {
    const ultima = this.form.get('ultimaVerificacion')?.value;
    const freq   = this.form.get('frecuenciaVerificacionDias')?.value;
    if (!ultima || !freq) return null;
    const d = new Date(ultima);
    d.setDate(d.getDate() + Number(freq));
    return d;
  }

  get nivelAlertaCalib(): string {
    const proxima = this.proximaCalibracionCalculada;
    if (!proxima) return 'ok';
    const dias = Math.ceil((proxima.getTime() - Date.now()) / 86400000);
    if (dias < 0) return 'vencido';
    if (dias <= 7) return 'critico';
    if (dias <= 30) return 'aviso';
    return 'ok';
  }

  get iconoAlertaCalib(): string {
    const map: Record<string, string> = {
      ok: 'check_circle', aviso: 'warning', critico: 'error', vencido: 'cancel'
    };
    return map[this.nivelAlertaCalib] || 'help';
  }

  guardar(): void {
    if (this.form.invalid) return;
    this.guardando = true;
    const payload: Equipment = {
      ...this.equipo,
      ...this.form.value,
      proximaCalibracion:  this.proximaCalibracionCalculada?.toISOString().split('T')[0],
      proximaVerificacion: this.proximaVerificacionCalculada?.toISOString().split('T')[0],
    };
    const op = this.esEdicion
      ? this.equipmentService.update(this.equipo!.id!, payload)
      : this.equipmentService.create(payload);

    op.subscribe({
      next: (eq) => {
        this.snackBar.open(
          this.esEdicion ? 'Equipo actualizado' : 'Equipo creado correctamente',
          'Cerrar', { duration: 3000 }
        );
        this.router.navigate(['/equipos', eq.id]);
      },
      error: () => {
        this.guardando = false;
        this.snackBar.open('Error al guardar. Revisa los datos.', 'Cerrar', { duration: 4000 });
      }
    });
  }

  abrirDialogBaja(): void {
    const ref = this.dialog.open(BajaDialogComponent, {
      width: '480px',
      data: { equipo: this.equipo }
    });
    ref.afterClosed().subscribe(resultado => {
      if (resultado) {
        this.snackBar.open('Equipo dado de baja', 'Cerrar', { duration: 3000 });
        this.router.navigate(['/equipos']);
      }
    });
  }

  volver(): void {
    this.router.navigate([this.esEdicion ? `/equipos/${this.equipo?.id}` : '/equipos']);
  }
}
