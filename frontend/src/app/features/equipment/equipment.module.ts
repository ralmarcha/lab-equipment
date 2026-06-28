import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { IncidenceDialogComponent } from './equipment-detail/incidence-dialog.component';
import { CalibrationDialogComponent } from './equipment-detail/calibration-dialog.component';
import { DocumentDialogComponent } from './equipment-detail/document-dialog.component';
import { ResolveIncidenceDialogComponent } from './equipment-detail/resolve-incidence-dialog.component';

// Angular Material
import { MatTableModule } from '@angular/material/table';
import { MatSortModule } from '@angular/material/sort';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDividerModule } from '@angular/material/divider';
import { MatBadgeModule } from '@angular/material/badge';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatButtonToggleModule } from '@angular/material/button-toggle';

import { EquipmentListComponent } from './equipment-list/equipment-list.component';
import { EquipmentFormComponent } from './equipment-form/equipment-form.component';
import { EquipmentDetailComponent } from './equipment-detail/equipment-detail.component';
import { BajaDialogComponent } from './baja-dialog/baja-dialog.component';
import { EditIncidenceDialogComponent } from './equipment-detail/edit-incidence-dialog.component';

const routes: Routes = [
  { path: '', component: EquipmentListComponent },
  { path: 'nuevo', component: EquipmentFormComponent },
  { path: ':id', component: EquipmentDetailComponent },
  { path: ':id/editar', component: EquipmentFormComponent },
];

@NgModule({
  declarations: [
    EquipmentListComponent,
    EquipmentFormComponent,
    EquipmentDetailComponent,
    BajaDialogComponent,
    IncidenceDialogComponent,
    CalibrationDialogComponent,
    DocumentDialogComponent,
    ResolveIncidenceDialogComponent,
    EditIncidenceDialogComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatProgressSpinnerModule,
    RouterModule.forChild(routes),
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatTabsModule,
    MatChipsModule,
    MatDialogModule,
    MatSnackBarModule,
    MatTooltipModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatCheckboxModule,
    MatDividerModule,
    MatBadgeModule,
    MatSlideToggleModule,
    MatButtonToggleModule,
  ],
})
export class EquipmentModule {}
