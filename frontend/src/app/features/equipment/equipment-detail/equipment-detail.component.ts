import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  Equipment,
  Incidence,
  CalibrationRecord,
  Document,
} from '../../../core/model/equipment.model';
import { EquipmentService } from '../../../core/service/equipment.service';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BajaDialogComponent } from '../baja-dialog/baja-dialog.component';

@Component({
  selector: 'app-equipment-detail',
  templateUrl: './equipment-detail.component.html',
  styleUrls: ['./equipment-detail.component.scss'],
})
export class EquipmentDetailComponent implements OnInit {
  equipo?: Equipment;
  incidencias: Incidence[] = [];
  calibraciones: CalibrationRecord[] = [];
  documentos: Document[] = [];
  cargando = true;

  get nivelAlerta(): string {
    if (!this.equipo) return 'ok';
    return this.equipmentService.calcularNivelAlerta(this.equipo).toLowerCase();
  }

  get diasRestantes(): number | null {
    if (!this.equipo) return null;
    return this.equipmentService.getDiasRestantes(this.equipo);
  }

  get iconoAlerta(): string {
    const map: Record<string, string> = {
      ok: 'check_circle',
      aviso: 'warning',
      critico: 'error',
      vencido: 'cancel',
    };
    return map[this.nivelAlerta] || 'help';
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private equipmentService: EquipmentService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.equipmentService.getById(id).subscribe((eq: Equipment) => {
        this.equipo = eq;
        this.cargando = false;
      });
      this.equipmentService
        .getIncidencias(id)
        .subscribe((i: Incidence[]) => (this.incidencias = i));
      this.equipmentService
        .getCalibraciones(id)
        .subscribe((c: CalibrationRecord[]) => (this.calibraciones = c));
      this.equipmentService
        .getDocumentos(id)
        .subscribe((d: Document[]) => (this.documentos = d));
    }
  }

  getIconoIncidencia(tipo: string): string {
    const map: Record<string, string> = {
      AVERIA: 'build',
      MANTENIMIENTO: 'handyman',
      CALIBRACION: 'tune',
      VERIFICACION: 'verified',
      OBSERVACION: 'visibility',
      OTRO: 'info',
    };
    return map[tipo] || 'info';
  }

  getIconoDocumento(tipo: string): string {
    const map: Record<string, string> = {
      PROCEDIMIENTO_ENSAYO: 'science',
      PROCEDIMIENTO_CALIBRACION: 'tune',
      NORMA_ENSAYO: 'gavel',
      CERTIFICADO_CALIBRACION: 'workspace_premium',
      MANUAL_FABRICANTE: 'menu_book',
      OTRO: 'description',
    };
    return map[tipo] || 'description';
  }

  volver(): void {
    this.router.navigate(['/equipos']);
  }

  editar(): void {
    this.router.navigate(['/equipos', this.equipo?.id, 'editar']);
  }

  abrirDialogBaja(): void {
    const ref = this.dialog.open(BajaDialogComponent, {
      width: '500px',
      data: { equipo: this.equipo },
    });
    ref.afterClosed().subscribe((resultado) => {
      if (resultado) {
        this.snackBar.open('Equipo dado de baja', 'Cerrar', { duration: 3000 });
        this.router.navigate(['/equipos']);
      }
    });
  }
}
