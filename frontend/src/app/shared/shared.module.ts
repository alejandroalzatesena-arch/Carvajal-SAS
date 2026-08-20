import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar.component';
import { LoadingSpinnerComponent } from './components/loading-spinner/loading-spinner.component';
import { StockBadgeComponent } from './components/stock-badge/stock-badge.component';

@NgModule({
  declarations: [
    NavbarComponent,
    LoadingSpinnerComponent,
    StockBadgeComponent
  ],
  imports: [
    CommonModule,
    RouterModule
  ],
  exports: [
    CommonModule,
    NavbarComponent,
    LoadingSpinnerComponent,
    StockBadgeComponent
  ]
})
export class SharedModule {}
