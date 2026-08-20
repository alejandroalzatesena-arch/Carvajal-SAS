import { Component, OnInit } from '@angular/core';
import { WishlistService } from '../../../core/services/wishlist.service';
import { WishlistItemResponse } from '../../../models/wishlist-item.model';

@Component({
  selector: 'app-wishlist-list',
  templateUrl: './wishlist-list.component.html',
  styleUrls: ['./wishlist-list.component.css']
})
export class WishlistListComponent implements OnInit {
  items: WishlistItemResponse[] = [];
  loading = true;
  errorMessage = '';
  editingProductId: number | null = null;
  editQuantity = 1;

  constructor(private wishlistService: WishlistService) {}

  ngOnInit(): void {
    this.loadItems();
  }

  loadItems(): void {
    this.loading = true;
    this.wishlistService.getItems().subscribe({
      next: (data) => {
        this.items = data;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Error al cargar la lista de deseos';
        this.loading = false;
      }
    });
  }

  startEdit(item: WishlistItemResponse): void {
    this.editingProductId = item.productId;
    this.editQuantity = item.desiredQuantity;
  }

  cancelEdit(): void {
    this.editingProductId = null;
  }

  updateQuantity(item: WishlistItemResponse): void {
    this.wishlistService.updateItem(item.productId, {
      productId: item.productId,
      desiredQuantity: this.editQuantity
    }).subscribe({
      next: () => {
        this.editingProductId = null;
        this.loadItems();
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Error al actualizar';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }

  removeItem(item: WishlistItemResponse): void {
    if (!confirm(`¿Eliminar "${item.productName}" de tu lista?`)) return;
    this.wishlistService.removeItem(item.productId).subscribe({
      next: () => this.loadItems(),
      error: () => {
        this.errorMessage = 'Error al eliminar';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }
}
