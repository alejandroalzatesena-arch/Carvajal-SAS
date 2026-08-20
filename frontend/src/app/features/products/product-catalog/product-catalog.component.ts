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
  filteredProducts: ProductResponse[] = [];
  categories: string[] = [];
  loading = true;
  errorMessage = '';
  addedProductId: number | null = null;

  searchQuery = '';
  selectedCategory = '';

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
        this.categories = [...new Set(data.map(p => p.category))].sort();
        this.applyFilters();
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Error al cargar productos';
        this.loading = false;
      }
    });
  }

  applyFilters(): void {
    let result = [...this.products];
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    }
    if (this.selectedCategory) {
      result = result.filter(p => p.category === this.selectedCategory);
    }
    this.filteredProducts = result;
  }

  onSearchChange(query: string): void {
    this.searchQuery = query;
    this.applyFilters();
  }

  onCategoryChange(category: string): void {
    this.selectedCategory = category;
    this.applyFilters();
  }

  clearFilters(): void {
    this.searchQuery = '';
    this.selectedCategory = '';
    this.applyFilters();
  }

  addToWishlist(product: ProductResponse): void {
    if (!this.authService.isAuthenticated()) return;
    this.addingId = product.id;
    this.wishlistService.addItem({ productId: product.id, desiredQuantity: 1 }).subscribe({
      next: () => {
        this.addingId = null;
        this.addedProductId = product.id;
        setTimeout(() => this.addedProductId = null, 2000);
      },
      error: () => {
        this.addingId = null;
      }
    });
  }

  get addingId(): number | null {
    return this._addingId;
  }

  set addingId(val: number | null) {
    this._addingId = val;
  }

  private _addingId: number | null = null;
}
