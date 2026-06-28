// src/app/features/labels/label-print.component.ts

import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { EquipmentService } from '../../core/services/equipment.service';
import { Equipment } from '../../core/models/equipment.model';

@Component({
  selector: 'app-label-print',
  templateUrl: './label-print.component.html',
  styleUrls: ['./label-print.component.scss']
})
export class LabelPrintComponent implements OnInit {

  equipos: Equipment[] = [];
  seleccionados: Set<string> = new Set();
  tipoEtiqueta: 'identificacion' | 'calibracion' = 'identificacion';
  tamano: 'pequena' | 'mediana' | 'grande' = 'mediana';
  mostrarQR = true;
  cargando = true;

  constructor(
    private route: ActivatedRoute,
    private equipmentService: EquipmentService
  ) {}

  ngOnInit(): void {
    this.equipmentService.getAll().subscribe(equipos => {
      this.equipos = equipos.filter(e => e.estado === 'ACTIVO');
      // Si venimos con un ID en la URL, preseleccionar
      const id = this.route.snapshot.queryParamMap.get('id');
      if (id) this.seleccionados.add(id);
      this.cargando = false;
    });
  }

  toggleSeleccion(id: string): void {
    this.seleccionados.has(id) ? this.seleccionados.delete(id) : this.seleccionados.add(id);
  }

  seleccionarTodos(): void {
    this.equipos.forEach(e => this.seleccionados.add(e.id!));
  }

  limpiarSeleccion(): void {
    this.seleccionados.clear();
  }

  get equiposSeleccionados(): Equipment[] {
    return this.equipos.filter(e => this.seleccionados.has(e.id!));
  }

  getNivelAlerta(eq: Equipment): string {
    return this.equipmentService.calcularNivelAlerta(eq);
  }

  getColorCalib(eq: Equipment): string {
    const nivel = this.getNivelAlerta(eq);
    const colores: Record<string, string> = {
      OK: '#2E7D32', AVISO: '#F9A825', CRITICO: '#E65100', VENCIDO: '#C62828'
    };
    return colores[nivel] || '#9E9E9E';
  }

  imprimirEtiquetas(): void {
    window.print();
  }
}

  hoy = new Date();

  getEstadoCalib(eq: Equipment): string {
    const nivel = this.getNivelAlerta(eq);
    const etiquetas: Record<string, string> = {
      OK: 'CALIBRADO', AVISO: 'PRÓX. CADUCIDAD', CRITICO: '¡ATENCIÓN!', VENCIDO: 'VENCIDA'
    };
    return etiquetas[nivel] || 'SIN DATOS';
  }
