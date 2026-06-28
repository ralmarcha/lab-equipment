import { Component, OnInit } from '@angular/core';
import { Equipment } from '../../../core/model/equipment.model';
import { EquipmentService } from '../../../core/service/equipment.service';

export interface TareaAgenda {
  equipo: Equipment;
  tipo: 'CALIBRACION' | 'VERIFICACION';
  fechaPrevista: Date;
  diasRestantes: number;
  urgencia: 'vencida' | 'hoy' | 'esta_semana' | 'este_mes' | 'proximo_mes';
}

@Component({
  selector: 'app-agenda',
  templateUrl: './agenda.component.html',
  styleUrls: ['./agenda.component.scss'],
})
export class AgendaComponent implements OnInit {
  vistaActiva: 'hoy' | 'semana' | 'mes' | 'todo' = 'semana';
  cargando = true;
  todasLasTareas: TareaAgenda[] = [];

  get tareasFiltradas(): TareaAgenda[] {
    return this.todasLasTareas.filter((t) => {
      if (this.vistaActiva === 'hoy') return t.diasRestantes <= 0;
      if (this.vistaActiva === 'semana') return t.diasRestantes <= 7;
      if (this.vistaActiva === 'mes') return t.diasRestantes <= 30;
      return true;
    });
  }

  get countHoy(): number {
    return this.todasLasTareas.filter((t) => t.diasRestantes <= 0).length;
  }
  get countSemana(): number {
    return this.todasLasTareas.filter((t) => t.diasRestantes <= 7).length;
  }
  get countMes(): number {
    return this.todasLasTareas.filter((t) => t.diasRestantes <= 30).length;
  }
  get countTodo(): number {
    return this.todasLasTareas.length;
  }

  get tareasAgrupadasPorFecha(): { fecha: Date; tareas: TareaAgenda[] }[] {
    const mapa = new Map<string, TareaAgenda[]>();
    this.tareasFiltradas.forEach((t) => {
      const key = t.fechaPrevista.toISOString().split('T')[0];
      if (!mapa.has(key)) mapa.set(key, []);
      mapa.get(key)!.push(t);
    });
    return Array.from(mapa.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, tareas]) => ({ fecha: new Date(k + 'T12:00:00'), tareas }));
  }

  constructor(private equipmentService: EquipmentService) {}

  ngOnInit(): void {
    this.equipmentService.getAll().subscribe((equipos: Equipment[]) => {
      this.todasLasTareas = this.construirAgenda(
        equipos.filter((e) => e.estado === 'ACTIVO'),
      );
      this.cargando = false;
    });
  }

  private construirAgenda(equipos: Equipment[]): TareaAgenda[] {
    const tareas: TareaAgenda[] = [];
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    equipos.forEach((eq) => {
      if (eq.seCalibraConFrecuencia && eq.proximaCalibracion) {
        const fecha = new Date(eq.proximaCalibracion + 'T12:00:00');
        const dias = Math.ceil((fecha.getTime() - hoy.getTime()) / 86400000);
        if (dias <= 60) {
          tareas.push({
            equipo: eq,
            tipo: 'CALIBRACION',
            fechaPrevista: fecha,
            diasRestantes: dias,
            urgencia: this.getUrgencia(dias),
          });
        }
      }
      if (eq.seVerificaConFrecuencia && eq.proximaVerificacion) {
        const fecha = new Date(eq.proximaVerificacion + 'T12:00:00');
        const dias = Math.ceil((fecha.getTime() - hoy.getTime()) / 86400000);
        if (dias <= 60) {
          tareas.push({
            equipo: eq,
            tipo: 'VERIFICACION',
            fechaPrevista: fecha,
            diasRestantes: dias,
            urgencia: this.getUrgencia(dias),
          });
        }
      }
    });

    return tareas.sort((a, b) => a.diasRestantes - b.diasRestantes);
  }

  private getUrgencia(dias: number): TareaAgenda['urgencia'] {
    if (dias < 0) return 'vencida';
    if (dias === 0) return 'hoy';
    if (dias <= 7) return 'esta_semana';
    if (dias <= 30) return 'este_mes';
    return 'proximo_mes';
  }

  etiquetaDias(dias: number): string {
    if (dias < 0) return `Vencida hace ${Math.abs(dias)} días`;
    if (dias === 0) return 'Vence HOY';
    if (dias === 1) return 'Vence mañana';
    return `En ${dias} días`;
  }

  esDiaHoy(fecha: Date): boolean {
    const h = new Date();
    h.setHours(0, 0, 0, 0);
    const f = new Date(fecha);
    f.setHours(0, 0, 0, 0);
    return h.getTime() === f.getTime();
  }

  esDiaPasado(fecha: Date): boolean {
    const h = new Date();
    h.setHours(0, 0, 0, 0);
    const f = new Date(fecha);
    f.setHours(0, 0, 0, 0);
    return f.getTime() < h.getTime();
  }

  exportarPDF(): void {
    window.print();
  }
}
