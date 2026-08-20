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
  successMessage = '';
  editingProductId: number | null = null;
  editQuantity = 1;
  showHistory = false;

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

  incrementQty(): void {
    this.editQuantity++;
  }

  decrementQty(): void {
    if (this.editQuantity > 1) {
      this.editQuantity--;
    }
  }

  updateQuantity(item: WishlistItemResponse): void {
    if (this.editQuantity < 1) return;
    this.wishlistService.updateItem(item.productId, {
      productId: item.productId,
      desiredQuantity: this.editQuantity
    }).subscribe({
      next: () => {
        this.editingProductId = null;
        this.successMessage = `"${item.productName}" actualizado`;
        this.loadItems();
        this.clearSuccess();
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Error al actualizar';
        this.clearError();
      }
    });
  }

  removeItem(item: WishlistItemResponse): void {
    if (!confirm(`¿Eliminar "${item.productName}" de tu lista?`)) return;
    this.wishlistService.removeItem(item.productId).subscribe({
      next: () => {
        this.successMessage = `"${item.productName}" eliminado de la lista`;
        this.loadItems();
        this.clearSuccess();
      },
      error: () => {
        this.errorMessage = 'Error al eliminar el producto';
        this.clearError();
      }
    });
  }

  get totalEstimated(): number {
    return this.items.reduce((sum, item) => sum + (item.productPrice * item.desiredQuantity), 0);
  }

  get outOfStockCount(): number {
    return this.items.filter(i => i.outOfStock).length;
  }

  toggleHistory(): void {
    this.showHistory = !this.showHistory;
  }

  private clearError(): void {
    setTimeout(() => this.errorMessage = '', 3000);
  }

  private clearSuccess(): void {
    setTimeout(() => this.successMessage = '', 3000);
  }
}
