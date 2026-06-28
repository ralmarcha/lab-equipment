// src/app/features/equipment/equipment-list/equipment-list.component.ts

import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Equipment } from '../../../core/model/equipment.model';
import { EquipmentService } from '../../../core/service/equipment.service';

@Component({
  selector: 'app-equipment-list',
  templateUrl: './equipment-list.component.html',
  styleUrls: ['./equipment-list.component.scss'],
})
export class EquipmentListComponent implements OnInit {
  columnas = [
    'alerta',
    'codigo',
    'nombre',
    'marca',
    'proximaCalibracion',
    'estado',
    'acciones',
  ];
  dataSource = new MatTableDataSource<Equipment>();
  totalAlertas = 0;

  filtro = '';
  estadoFiltro = '';
  alertaFiltro = '';

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private equipmentService: EquipmentService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.cargarEquipos();
    this.cargarAlertas();
    this.configurarFiltroPersonalizado();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  cargarEquipos(): void {
    this.equipmentService.getAll().subscribe((equipos) => {
      // Enriquecer cada equipo con nivel de alerta y días restantes
      const enriched = equipos.map((eq) => ({
        ...eq,
        nivelAlerta: this.equipmentService.calcularNivelAlerta(eq),
        diasRestantes: this.equipmentService.getDiasRestantes(eq),
      }));
      this.dataSource.data = enriched;
    });
  }

  cargarAlertas(): void {
    this.equipmentService.getAlertasCalibracion().subscribe((alertas) => {
      this.totalAlertas = alertas.totalAlertas;
    });
  }

  configurarFiltroPersonalizado(): void {
    this.dataSource.filterPredicate = (data: any, filter: string) => {
      const filters = JSON.parse(filter);

      const matchTexto =
        !filters.texto ||
        data.numeroRegistro?.toLowerCase().includes(filters.texto) ||
        data.nombre?.toLowerCase().includes(filters.texto) ||
        data.marca?.toLowerCase().includes(filters.texto) ||
        data.numeroSerie?.toLowerCase().includes(filters.texto);

      const matchEstado = !filters.estado || data.estado === filters.estado;
      const matchAlerta =
        !filters.alerta ||
        (filters.alerta === 'VENCIDO'
          ? ['VENCIDO', 'CRITICO', 'AVISO'].includes(data.nivelAlerta)
          : data.nivelAlerta === filters.alerta);

      return matchTexto && matchEstado && matchAlerta;
    };
  }

  aplicarFiltro(): void {
    this.dataSource.filter = JSON.stringify({
      texto: this.filtro.toLowerCase(),
      estado: this.estadoFiltro,
      alerta: this.alertaFiltro,
    });
  }

  getIconoAlerta(nivel: string): string {
    const iconos: Record<string, string> = {
      OK: 'check_circle',
      AVISO: 'warning',
      CRITICO: 'error',
      VENCIDO: 'cancel',
    };
    return iconos[nivel] || 'help';
  }

  getTooltipAlerta(row: any): string {
    if (row.nivelAlerta === 'VENCIDO')
      return `Calibración vencida hace ${Math.abs(row.diasRestantes)} días`;
    if (row.nivelAlerta === 'CRITICO')
      return `¡Calibración en ${row.diasRestantes} días!`;
    if (row.nivelAlerta === 'AVISO')
      return `Calibración en ${row.diasRestantes} días`;
    return 'Calibración al día';
  }

  verAlertas(): void {
    // Navegar a dashboard de alertas o abrir dialog
    this.aplicarFiltroAlertasRapido();
  }

  aplicarFiltroAlertasRapido(): void {
    this.filtro = '';
    this.estadoFiltro = '';
    this.alertaFiltro = 'VENCIDO';
    this.aplicarFiltro();
  }
  eliminar(equipo: Equipment): void {
    if (confirm(`¿Eliminar el equipo "${equipo.nombre}"?`)) {
      this.equipmentService.delete(equipo.id!).subscribe(() => {
        this.snackBar.open('Equipo eliminado correctamente', 'Cerrar', {
          duration: 3000,
        });
        this.cargarEquipos();
      });
    }
  }
}
