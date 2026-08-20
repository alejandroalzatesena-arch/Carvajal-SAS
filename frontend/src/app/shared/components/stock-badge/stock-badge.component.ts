import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-stock-badge',
  template: `
    <span class="badge" [class]="badgeClass">
      {{ label }}
    </span>
  `,
  styles: [`
    .badge {
      display: inline-block;
      padding: 0.2rem 0.6rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 600;
    }
    .in-stock {
      background: #e8f5e9;
      color: #2e7d32;
    }
    .low-stock {
      background: #fff3e0;
      color: #e65100;
    }
    .out-of-stock {
      background: #ffebee;
      color: #c62828;
    }
  `]
})
export class StockBadgeComponent {
  @Input() stock = 0;
  @Input() outOfStock = false;

  get badgeClass(): string {
    if (this.outOfStock || this.stock === 0) return 'out-of-stock';
    if (this.stock <= 5) return 'low-stock';
    return 'in-stock';
  }

  get label(): string {
    if (this.outOfStock || this.stock === 0) return 'Agotado';
    if (this.stock <= 5) return `Stock bajo (${this.stock})`;
    return `En stock (${this.stock})`;
  }
}
