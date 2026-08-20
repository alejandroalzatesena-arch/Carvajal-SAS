import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { WishlistListComponent } from './wishlist-list/wishlist-list.component';
import { WishlistHistoryComponent } from './wishlist-history/wishlist-history.component';
import { AuthGuard } from '../../core/guards/auth.guard';

const routes: Routes = [
  { path: '', component: WishlistListComponent, canActivate: [AuthGuard] },
  { path: 'history', component: WishlistHistoryComponent, canActivate: [AuthGuard] }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class WishlistRoutingModule {}
