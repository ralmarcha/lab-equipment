import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterModule,
    CommonModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatSidenavModule,
    MatListModule,
  ],
  template: `
    <mat-toolbar
      style="background:#1565C0; color:white; position:sticky; top:0; z-index:100;"
    >
      <mat-icon style="margin-right:8px;">science</mat-icon>
      <span style="font-weight:700; font-size:1.1rem;"
        >Control de Equipos de Laboratorio</span
      >
      <span style="flex:1;"></span>
      <a
        mat-button
        style="color:white;"
        routerLink="/equipos"
        routerLinkActive="active-link"
      >
        <mat-icon>inventory_2</mat-icon> Equipos
      </a>
      <a
        mat-button
        style="color:white;"
        routerLink="/agenda"
        routerLinkActive="active-link"
      >
        <mat-icon>event_note</mat-icon> Agenda
      </a>
      <a
        mat-button
        style="color:white;"
        routerLink="/etiquetas"
        routerLinkActive="active-link"
      >
        <mat-icon>label</mat-icon> Etiquetas
      </a>
    </mat-toolbar>

    <router-outlet></router-outlet>
  `,
  styles: [
    `
      .active-link {
        background: rgba(255, 255, 255, 0.2);
        border-radius: 4px;
      }
    `,
  ],
})
export class AppComponent {
  title = 'frontend';
}
