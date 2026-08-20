import { Component, OnInit } from '@angular/core';
import { ProductService } from '../../../core/services/product.service';
import { AuthService } from '../../../core/services/auth.service';
import { WishlistService } from '../../../core/services/wishlist.service';
import { ProductResponse } from '../../../models/product.model';

@Component({
  selector: 'app-product-catalog',
  templateUrl: './product-catalog.component.html',
  styleUrls: ['./product-catalog.component.css']
})
export class ProductCatalogComponent implements OnInit {
  products: ProductResponse[] = [];
  loading = true;
  errorMessage = '';
  addingId: number | null = null;

  constructor(
    private productService: ProductService,
    public authService: AuthService,
    private wishlistService: WishlistService
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = true;
    this.productService.getAll().subscribe({
      next: (data) => {
        this.products = data;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Error al cargar productos';
        this.loading = false;
      }
    });
  }

  addToWishlist(product: ProductResponse): void {
    if (!this.authService.isAuthenticated()) return;
    this.addingId = product.id;
    this.wishlistService.addItem({ productId: product.id, desiredQuantity: 1 }).subscribe({
      next: () => {
        this.addingId = null;
      },
      error: () => {
        this.addingId = null;
      }
    });
  }
}
