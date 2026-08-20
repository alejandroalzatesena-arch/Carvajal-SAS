import { Component, OnInit } from '@angular/core';
import { WishlistHistoryResponse } from '../../../models/wishlist-history.model';
import { WishlistService } from '../../../core/services/wishlist.service';

@Component({
  selector: 'app-wishlist-history',
  templateUrl: './wishlist-history.component.html',
  styleUrls: ['./wishlist-history.component.css']
})
export class WishlistHistoryComponent implements OnInit {
  history: WishlistHistoryResponse[] = [];
  loading = true;

  constructor(private wishlistService: WishlistService) {}

  ngOnInit(): void {
    this.wishlistService.getHistory().subscribe({
      next: (data) => {
        this.history = data;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  getActionLabel(action: string): string {
    switch (action) {
      case 'ADDED': return 'Agregado';
      case 'UPDATED': return 'Actualizado';
      case 'REMOVED': return 'Eliminado';
      default: return action;
    }
  }

  getActionClass(action: string): string {
    switch (action) {
      case 'ADDED': return 'action-added';
      case 'UPDATED': return 'action-updated';
      case 'REMOVED': return 'action-removed';
      default: return '';
    }
  }
}
