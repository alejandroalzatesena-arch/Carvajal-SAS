import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-stock-badge',
  template: `
    <span class="badge" [class]="badgeClass" [title]="tooltipText">
      <span class="badge-dot" *ngIf="outOfStock || stock === 0"></span>
      {{ label }}
    </span>
  `,
  styles: [`
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      padding: 0.2rem 0.6rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 600;
      white-space: nowrap;
    }
    .badge-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: currentColor;
      animation: pulse 1.5s ease-in-out infinite;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.4; transform: scale(0.8); }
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
      animation: badge-shake 0.5s ease-in-out;
    }
    @keyframes badge-shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-2px); }
      75% { transform: translateX(2px); }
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

  get tooltipText(): string {
    if (this.outOfStock || this.stock === 0) return 'Este producto no tiene stock disponible';
    if (this.stock <= 5) return `Quedan solo ${this.stock} unidades`;
    return `${this.stock} unidades disponibles`;
  }
}
