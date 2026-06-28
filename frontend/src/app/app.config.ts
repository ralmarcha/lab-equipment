import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideHttpClient } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [
    provideAnimations(),
    provideHttpClient(),
    provideRouter([
      { path: '', redirectTo: '/equipos', pathMatch: 'full' },
      {
        path: 'equipos',
        loadChildren: () =>
          import('./features/equipment/equipment.module').then(
            (m) => m.EquipmentModule,
          ),
      },
      {
        path: 'agenda',
        loadChildren: () =>
          import('./features/agenda/agenda.module').then((m) => m.AgendaModule),
      },
      {
        path: 'etiquetas',
        loadChildren: () =>
          import('./features/labels/labels.module').then((m) => m.LabelsModule),
      },
    ]),
  ],
};
