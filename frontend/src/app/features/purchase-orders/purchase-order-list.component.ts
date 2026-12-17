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
  LocalPurchaseOrder,
  NewPurchaseOrderInput,
  PROCUREMENT_CATEGORIES,
  ProcurementCategory,
  PurchaseOrderStatus
} from '../../core/services/local-procurement.service';

Chart.register(...registerables);

const MONTH_LABELS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

@Component({
  selector: 'app-purchase-order-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="purchase-orders-container">
      <!-- Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 pb-2 border-bottom">
        <div>
          <h2 class="h3 fw-bold text-dark mb-1">
            <i class="bi bi-cart-check text-primary me-2"></i>Purchase Orders
          </h2>
          <p class="text-muted small mb-0">
            Create purchase orders, monitor monthly spend, and manage fulfillment status in localStorage.
          </p>
        </div>
        <span class="badge bg-primary-subtle text-primary fs-6">{{ orders.length }} Purchase Orders</span>
      </div>

      <!-- Live Purchase Orders Chart -->
      <div class="card shadow-sm mb-4">
        <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <h5 class="fw-bold mb-0 text-dark">
            <i class="bi bi-graph-up-arrow text-primary me-2"></i>Purchase Orders
          </h5>
          <span class="badge bg-light text-secondary border">Monthly Spend Trend (₹)</span>
        </div>
        <div class="card-body">
          <div class="chart-wrapper">
            <canvas #poChartCanvas></canvas>
          </div>
        </div>
      </div>

      <!-- Add Purchase Order Form -->
      <div class="card shadow-sm mb-4">
        <div class="card-header bg-white py-3">
          <h5 class="fw-bold mb-0 text-dark">
            <i class="bi bi-plus-circle-fill text-primary me-2"></i>Add New Purchase Order
          </h5>
        </div>
        <div class="card-body">
          <form (ngSubmit)="onAddOrder()" #poForm="ngForm" class="row g-3">
            <div class="col-12 col-md-4">
              <label class="form-label small fw-semibold">Supplier</label>
              <input
                type="text"
                name="supplier"
                class="form-control form-control-sm"
                list="poSupplierOptions"
                [(ngModel)]="newOrder.supplier"
                placeholder="Select or enter supplier"
                required
              />
              <datalist id="poSupplierOptions">
                <option *ngFor="let s of supplierOptions" [value]="s"></option>
              </datalist>
            </div>
            <div class="col-12 col-md-4">
              <label class="form-label small fw-semibold">Product</label>
              <input
                type="text"
                name="product"
                class="form-control form-control-sm"
                list="poProductOptions"
                [(ngModel)]="newOrder.product"
                placeholder="Select or enter product"
                required
              />
              <datalist id="poProductOptions">
                <option *ngFor="let p of productOptions" [value]="p"></option>
              </datalist>
            </div>
            <div class="col-12 col-md-4">
              <label class="form-label small fw-semibold">Category</label>
              <select
                name="category"
                class="form-select form-select-sm"
                [(ngModel)]="newOrder.category"
                required
              >
                <option *ngFor="let cat of categories" [value]="cat">{{ cat }}</option>
              </select>
            </div>
            <div class="col-6 col-md-2">
              <label class="form-label small fw-semibold">Quantity</label>
              <input
                type="number"
                name="quantity"
                min="1"
                class="form-control form-control-sm"
                [(ngModel)]="newOrder.quantity"
                required
              />
            </div>
            <div class="col-6 col-md-3">
              <label class="form-label small fw-semibold">Unit Price (₹)</label>
              <input
                type="number"
                name="unitPrice"
                min="0"
                step="0.01"
                class="form-control form-control-sm"
                [(ngModel)]="newOrder.unitPrice"
                required
              />
            </div>
            <div class="col-6 col-md-3">
              <label class="form-label small fw-semibold">Order Date</label>
              <input
                type="date"
                name="orderDate"
                class="form-control form-control-sm"
                [(ngModel)]="newOrder.orderDate"
                required
              />
            </div>
            <div class="col-6 col-md-2">
              <label class="form-label small fw-semibold">Status</label>
              <select
                name="status"
                class="form-select form-select-sm"
                [(ngModel)]="newOrder.status"
                required
              >
                <option *ngFor="let st of statuses" [value]="st">{{ st }}</option>
              </select>
            </div>
            <div class="col-12 col-md-2 d-flex align-items-end">
              <button
                type="submit"
                class="btn btn-primary btn-sm w-100 fw-semibold"
                [disabled]="!poForm.form.valid"
              >
                <i class="bi bi-plus-lg me-1"></i>Add PO
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Filter & Table -->
      <div class="card shadow-sm">
        <div class="card-header bg-white py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <h5 class="fw-bold mb-0 text-dark">Purchase Orders Register</h5>
          <div class="d-flex flex-wrap gap-2">
            <select class="form-select form-select-sm w-auto" [(ngModel)]="categoryFilter">
              <option value="ALL">All Categories</option>
              <option *ngFor="let cat of categories" [value]="cat">{{ cat }}</option>
            </select>
            <select class="form-select form-select-sm w-auto" [(ngModel)]="statusFilter">
              <option value="ALL">All Statuses</option>
              <option *ngFor="let st of statuses" [value]="st">{{ st }}</option>
            </select>
          </div>
        </div>
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th class="small text-uppercase text-muted">PO #</th>
                <th class="small text-uppercase text-muted">Supplier</th>
                <th class="small text-uppercase text-muted">Product</th>
                <th class="small text-uppercase text-muted">Category</th>
                <th class="small text-uppercase text-muted text-end">Qty</th>
                <th class="small text-uppercase text-muted text-end">Unit Price</th>
                <th class="small text-uppercase text-muted text-end">Total Amount</th>
                <th class="small text-uppercase text-muted">Order Date</th>
                <th class="small text-uppercase text-muted">Status</th>
                <th class="small text-uppercase text-muted text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let po of filteredOrders">
                <td class="fw-semibold text-primary text-nowrap">{{ po.poNumber }}</td>
                <td>{{ po.supplier }}</td>
                <td>{{ po.product }}</td>
                <td><span class="badge bg-light text-dark border">{{ po.category }}</span></td>
                <td class="text-end">{{ po.quantity }}</td>
                <td class="text-end text-nowrap">₹{{ po.unitPrice | number:'1.2-2' }}</td>
                <td class="text-end fw-semibold text-nowrap">₹{{ po.totalAmount | number:'1.2-2' }}</td>
                <td class="text-muted small text-nowrap">{{ po.orderDate }}</td>
                <td>
                  <span class="badge" [ngClass]="getStatusBadgeClass(po.status)">{{ po.status }}</span>
                </td>
                <td class="text-center">
                  <button
                    type="button"
                    class="btn btn-outline-danger btn-sm"
                    title="Delete purchase order"
                    (click)="deleteOrder(po.id)"
                  >
                    <i class="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
              <tr *ngIf="filteredOrders.length === 0">
                <td colspan="10" class="text-center py-4 text-muted">No purchase orders match the current filter.</td>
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
export class PurchaseOrderListComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('poChartCanvas') chartCanvas?: ElementRef<HTMLCanvasElement>;

  orders: LocalPurchaseOrder[] = [];
  supplierOptions: string[] = [];
  productOptions: string[] = [];
  categoryFilter: 'ALL' | ProcurementCategory = 'ALL';
  statusFilter: 'ALL' | PurchaseOrderStatus = 'ALL';

  readonly categories = PROCUREMENT_CATEGORIES;
  readonly statuses: PurchaseOrderStatus[] = [
    'Pending',
    'Approved',
    'Ordered',
    'Received',
    'Cancelled'
  ];
  newOrder: NewPurchaseOrderInput = this.createEmptyForm();

  private subscription?: Subscription;
  private chart?: Chart;
  private viewInitialized = false;

  constructor(
    private localProcurementService: LocalProcurementService,
    private cdr: ChangeDetectorRef
  ) {}

  get filteredOrders(): LocalPurchaseOrder[] {
    return this.orders.filter((po) => {
      const matchesCat = this.categoryFilter === 'ALL' || po.category === this.categoryFilter;
      const matchesStatus = this.statusFilter === 'ALL' || po.status === this.statusFilter;
      return matchesCat && matchesStatus;
    });
  }

  ngOnInit(): void {
    this.subscription = this.localProcurementService.state$.subscribe((state) => {
      this.orders = state.purchaseOrders;
      this.supplierOptions = state.suppliers.map((s) => s.name);
      this.productOptions = state.products.map((p) => p.name);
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

  onAddOrder(): void {
    if (!this.newOrder.supplier.trim() || !this.newOrder.product.trim()) {
      return;
    }
    this.localProcurementService.addPurchaseOrder(this.newOrder);
    this.newOrder = this.createEmptyForm();
  }

  deleteOrder(id: number): void {
    this.localProcurementService.deletePurchaseOrder(id);
  }

  getStatusBadgeClass(status: PurchaseOrderStatus): string {
    switch (status) {
      case 'Received':
        return 'bg-success-subtle text-success';
      case 'Approved':
        return 'bg-primary-subtle text-primary';
      case 'Ordered':
        return 'bg-info-subtle text-info-emphasis';
      case 'Pending':
        return 'bg-warning-subtle text-warning-emphasis';
      case 'Cancelled':
        return 'bg-danger-subtle text-danger';
    }
  }

  private createEmptyForm(): NewPurchaseOrderInput {
    return {
      supplier: '',
      product: '',
      category: 'Mechanical',
      quantity: 1,
      unitPrice: 1000,
      orderDate: new Date().toISOString().split('T')[0],
      status: 'Pending'
    };
  }

  private renderChart(): void {
    const canvas = this.chartCanvas?.nativeElement;
    if (!canvas) {
      return;
    }

    const monthlySpend = new Array<number>(12).fill(0);
    for (const po of this.orders) {
      const month = Number(po.orderDate.split('-')[1]);
      if (month >= 1 && month <= 12) {
        monthlySpend[month - 1] += po.totalAmount;
      }
    }

    if (this.chart) {
      this.chart.data.labels = MONTH_LABELS;
      this.chart.data.datasets[0].data = monthlySpend;
      this.chart.update();
      return;
    }

    this.chart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: MONTH_LABELS,
        datasets: [
          {
            label: 'PO Spend (₹)',
            data: monthlySpend,
            borderColor: '#1e3a8a',
            backgroundColor: 'rgba(30, 58, 138, 0.12)',
            fill: true,
            tension: 0.3,
            pointRadius: 4,
            pointBackgroundColor: '#1e3a8a'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: (value) => `₹${Number(value).toLocaleString('en-IN')}`
            }
          }
        }
      }
    });
  }
}
