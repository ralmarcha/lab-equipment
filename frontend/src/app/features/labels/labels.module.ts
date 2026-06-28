import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { LabelPrintComponent } from './label-print/label-print.component';

const routes: Routes = [{ path: '', component: LabelPrintComponent }];

@NgModule({
  declarations: [LabelPrintComponent],
  imports: [CommonModule, RouterModule.forChild(routes)],
})
export class LabelsModule {}
