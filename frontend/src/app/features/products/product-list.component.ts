import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Chart, registerables } from 'chart.js';
import { Subscription } from 'rxjs';
import {
  LocalProcurementService,
  LocalProduct,
  NewProductInput,
  PROCUREMENT_CATEGORIES,
  ProcurementCategory
} from '../../core/services/local-procurement.service';

Chart.register(...registerables);

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="products-container">
      <!-- Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 pb-2 border-bottom">
        <div>
          <h2 class="h3 fw-bold text-dark mb-1">
            <i class="bi bi-boxes text-primary me-2"></i>Products
          </h2>
          <p class="text-muted small mb-0">
            Maintain product SKUs, stock quantities, reorder thresholds, and unit pricing in localStorage.
          </p>
        </div>
        <span class="badge bg-primary-subtle text-primary fs-6">{{ products.length }} Products</span>
      </div>

      <!-- Live Products Chart -->
      <div class="card shadow-sm mb-4">
        <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <h5 class="fw-bold mb-0 text-dark">
            <i class="bi bi-bar-chart-fill text-primary me-2"></i>Products
          </h5>
          <span class="badge bg-light text-secondary border">Stock Quantity by Category</span>
        </div>
        <div class="card-body">
          <div class="chart-wrapper">
            <canvas #productsChartCanvas></canvas>
          </div>
        </div>
      </div>

      <!-- Add Product Form -->
      <div class="card shadow-sm mb-4">
        <div class="card-header bg-white py-3">
          <h5 class="fw-bold mb-0 text-dark">
            <i class="bi bi-plus-circle-fill text-primary me-2"></i>Add New Product
          </h5>
        </div>
        <div class="card-body">
          <form (ngSubmit)="onAddProduct()" #productForm="ngForm" class="row g-3">
            <div class="col-6 col-md-3">
              <label class="form-label small fw-semibold">SKU</label>
              <input
                type="text"
                name="sku"
                class="form-control form-control-sm"
                [(ngModel)]="newProduct.sku"
                placeholder="PRD-MEC-005"
                required
              />
            </div>
            <div class="col-12 col-md-5">
              <label class="form-label small fw-semibold">Product Name</label>
              <input
                type="text"
                name="name"
                class="form-control form-control-sm"
                [(ngModel)]="newProduct.name"
                placeholder="e.g. Precision Servo Coupling"
                required
              />
            </div>
            <div class="col-6 col-md-4">
              <label class="form-label small fw-semibold">Category</label>
              <select
                name="category"
                class="form-select form-select-sm"
                [(ngModel)]="newProduct.category"
                required
              >
                <option *ngFor="let cat of categories" [value]="cat">{{ cat }}</option>
              </select>
            </div>
            <div class="col-6 col-md-3">
              <label class="form-label small fw-semibold">Unit Price (₹)</label>
              <input
                type="number"
                name="unitPrice"
                min="0"
                step="0.01"
                class="form-control form-control-sm"
                [(ngModel)]="newProduct.unitPrice"
                required
              />
            </div>
            <div class="col-6 col-md-3">
              <label class="form-label small fw-semibold">Stock Quantity</label>
              <input
                type="number"
                name="stockQuantity"
                min="0"
                class="form-control form-control-sm"
                [(ngModel)]="newProduct.stockQuantity"
                required
              />
            </div>
            <div class="col-6 col-md-3">
              <label class="form-label small fw-semibold">Reorder Level</label>
              <input
                type="number"
                name="reorderLevel"
                min="0"
                class="form-control form-control-sm"
                [(ngModel)]="newProduct.reorderLevel"
                required
              />
            </div>
            <div class="col-6 col-md-3">
              <label class="form-label small fw-semibold">Unit</label>
              <input
                type="text"
                name="unit"
                class="form-control form-control-sm"
                [(ngModel)]="newProduct.unit"
                placeholder="PCS / TON / BOX"
                required
              />
            </div>
            <div class="col-12 d-flex justify-content-end">
              <button
                type="submit"
                class="btn btn-primary btn-sm px-4 fw-semibold"
                [disabled]="!productForm.form.valid"
              >
                <i class="bi bi-plus-lg me-1"></i>Add Product
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Filter & Table -->
      <div class="card shadow-sm">
        <div class="card-header bg-white py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <h5 class="fw-bold mb-0 text-dark">Product Catalog</h5>
          <div class="d-flex flex-wrap gap-2">
            <input
              type="text"
              class="form-control form-control-sm w-auto"
              placeholder="Search SKU or name..."
              [(ngModel)]="searchKeyword"
            />
            <select class="form-select form-select-sm w-auto" [(ngModel)]="categoryFilter">
              <option value="ALL">All Categories</option>
              <option *ngFor="let cat of categories" [value]="cat">{{ cat }}</option>
            </select>
          </div>
        </div>
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th class="small text-uppercase text-muted">SKU</th>
                <th class="small text-uppercase text-muted">Product Name</th>
                <th class="small text-uppercase text-muted">Category</th>
                <th class="small text-uppercase text-muted text-end">Unit Price</th>
                <th class="small text-uppercase text-muted text-end">Stock Qty</th>
                <th class="small text-uppercase text-muted text-end">Reorder Level</th>
                <th class="small text-uppercase text-muted">Unit</th>
                <th class="small text-uppercase text-muted text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let p of filteredProducts">
                <td class="fw-semibold text-primary text-nowrap">{{ p.sku }}</td>
                <td class="fw-semibold text-dark">{{ p.name }}</td>
                <td><span class="badge bg-light text-dark border">{{ p.category }}</span></td>
                <td class="text-end text-nowrap">₹{{ p.unitPrice | number:'1.2-2' }}</td>
                <td class="text-end">
                  <span
                    class="badge"
                    [ngClass]="p.stockQuantity <= p.reorderLevel ? 'bg-danger-subtle text-danger' : 'bg-success-subtle text-success'"
                  >
                    {{ p.stockQuantity }}
                  </span>
                </td>
                <td class="text-end text-muted">{{ p.reorderLevel }}</td>
                <td>{{ p.unit }}</td>
                <td class="text-center">
                  <button
                    type="button"
                    class="btn btn-outline-danger btn-sm"
                    title="Delete product"
                    (click)="deleteProduct(p.id)"
                  >
                    <i class="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
              <tr *ngIf="filteredProducts.length === 0">
                <td colspan="8" class="text-center py-4 text-muted">No products match the current filter.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .chart-wrapper { position: relative; height: 260px; width: 100%; }
  `]
})
export class ProductListComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('productsChartCanvas') chartCanvas?: ElementRef<HTMLCanvasElement>;

  products: LocalProduct[] = [];
  searchKeyword = '';
  categoryFilter: 'ALL' | ProcurementCategory = 'ALL';

  readonly categories = PROCUREMENT_CATEGORIES;
  newProduct: NewProductInput = this.createEmptyForm();

  private subscription?: Subscription;
  private chart?: Chart;
  private viewInitialized = false;

  constructor(
    private localProcurementService: LocalProcurementService,
    private cdr: ChangeDetectorRef
  ) {}

  get filteredProducts(): LocalProduct[] {
    const q = this.searchKeyword.trim().toLowerCase();
    return this.products.filter((p) => {
      const matchesCat = this.categoryFilter === 'ALL' || p.category === this.categoryFilter;
      const matchesQuery =
        !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }

  ngOnInit(): void {
    this.subscription = this.localProcurementService.products$.subscribe((items) => {
      this.products = items;
      if (this.viewInitialized) {
        this.renderChart();
      }
      this.cdr.markForCheck();
    });
  }

  ngAfterViewInit(): void {
    this.viewInitialized = true;
    this.renderChart();
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
    this.chart?.destroy();
  }

  onAddProduct(): void {
    if (!this.newProduct.sku.trim() || !this.newProduct.name.trim()) {
      return;
    }
    this.localProcurementService.addProduct(this.newProduct);
    this.newProduct = this.createEmptyForm();
  }

  deleteProduct(id: number): void {
    this.localProcurementService.deleteProduct(id);
  }

  private createEmptyForm(): NewProductInput {
    return {
      sku: '',
      name: '',
      category: 'Mechanical',
      unitPrice: 500,
      stockQuantity: 50,
      reorderLevel: 15,
      unit: 'PCS'
    };
  }

  private renderChart(): void {
    const canvas = this.chartCanvas?.nativeElement;
    if (!canvas) {
      return;
    }

    const stockTotals = this.categories.map((cat) =>
      this.products
        .filter((p) => p.category === cat)
        .reduce((sum, p) => sum + p.stockQuantity, 0)
    );

    if (this.chart) {
      this.chart.data.labels = this.categories;
      this.chart.data.datasets[0].data = stockTotals;
      this.chart.update();
      return;
    }

    this.chart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: this.categories,
        datasets: [
          {
            label: 'Stock Quantity',
            data: stockTotals,
            backgroundColor: ['#1e3a8a', '#0284c7', '#0d9488', '#d97706', '#7c3aed'],
            borderRadius: 6
          }
        ]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { x: { beginAtZero: true } }
      }
    });
  }
}
