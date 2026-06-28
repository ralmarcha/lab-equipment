import { Component, OnInit } from '@angular/core';
import { Equipment } from '../../../core/model/equipment.model';
import { EquipmentService } from '../../../core/service/equipment.service';

@Component({
  selector: 'app-label-print',
  templateUrl: './label-print.component.html',
  styleUrls: ['./label-print.component.scss'],
})
export class LabelPrintComponent implements OnInit {
  equipos: Equipment[] = [];
  seleccionados: Set<string> = new Set();
  tipoEtiqueta: 'identificacion' | 'calibracion' = 'identificacion';
  tamano: 'pequena' | 'mediana' | 'grande' = 'mediana';
  cargando = true;
  hoy = new Date();

  constructor(private equipmentService: EquipmentService) {}

  ngOnInit(): void {
    this.equipmentService.getAll().subscribe((equipos: Equipment[]) => {
      this.equipos = equipos.filter((e) => e.estado === 'ACTIVO');
      this.cargando = false;
    });
  }

  toggleSeleccion(id: string): void {
    this.seleccionados.has(id)
      ? this.seleccionados.delete(id)
      : this.seleccionados.add(id);
  }

  seleccionarTodos(): void {
    this.equipos.forEach((e) => this.seleccionados.add(e.id!));
  }

  limpiarSeleccion(): void {
    this.seleccionados.clear();
  }

  get equiposSeleccionados(): Equipment[] {
    return this.equipos.filter((e) => this.seleccionados.has(e.id!));
  }

  getNivelAlerta(eq: Equipment): string {
    return this.equipmentService.calcularNivelAlerta(eq);
  }

  getColorCalib(eq: Equipment): string {
    const nivel = this.getNivelAlerta(eq);
    const colores: Record<string, string> = {
      OK: '#2E7D32',
      AVISO: '#F9A825',
      CRITICO: '#E65100',
      VENCIDO: '#C62828',
    };
    return colores[nivel] || '#9E9E9E';
  }

  getEstadoCalib(eq: Equipment): string {
    const nivel = this.getNivelAlerta(eq);
    const etiquetas: Record<string, string> = {
      OK: 'CALIBRADO',
      AVISO: 'PRÓX. CADUCIDAD',
      CRITICO: '¡ATENCIÓN!',
      VENCIDO: 'VENCIDA',
    };
    return etiquetas[nivel] || 'SIN DATOS';
  }

  imprimirEtiquetas(): void {
    window.print();
  }
}
