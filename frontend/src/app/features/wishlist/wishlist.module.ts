import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WishlistRoutingModule } from './wishlist-routing.module';
import { WishlistListComponent } from './wishlist-list/wishlist-list.component';
import { WishlistHistoryComponent } from './wishlist-history/wishlist-history.component';
import { SharedModule } from '../../shared/shared.module';

@NgModule({
  declarations: [
    WishlistListComponent,
    WishlistHistoryComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    SharedModule,
    WishlistRoutingModule
  ]
})
export class WishlistModule {}
