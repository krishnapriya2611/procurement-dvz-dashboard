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
import { RouterLink } from '@angular/router';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { Subscription } from 'rxjs';
import {
  LocalProcurementService,
  PROCUREMENT_CATEGORIES,
  ProcurementStoreState
} from '../../core/services/local-procurement.service';

Chart.register(...registerables);

const CATEGORY_COLORS = ['#1e3a8a', '#0284c7', '#0d9488', '#d97706', '#7c3aed'];
const MONTH_LABELS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="dashboard-container">
      <!-- Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4 pb-3 border-bottom">
        <div>
          <div class="d-flex align-items-center gap-2 mb-1">
            <h2 class="h3 fw-bold text-dark mb-0">
              <i class="bi bi-speedometer2 text-primary me-2"></i>Procurement Analytics Dashboard
            </h2>
            <span class="badge bg-success-subtle text-success border border-success-subtle">
              <i class="bi bi-hdd-stack me-1"></i>Standalone Mode (localStorage)
            </span>
          </div>
          <p class="text-muted small mb-0">
            Live overview across Suppliers, Products, Requisitions, Quotations, and Purchase Orders.
          </p>
        </div>

        <button
          type="button"
          class="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1 shadow-sm"
          (click)="resetAllDemoData()"
        >
          <i class="bi bi-arrow-counterclockwise"></i> Reset Demo Data
        </button>
      </div>

      <!-- KPI Summary Cards -->
      <div class="row g-3 g-md-4 mb-4">
        <div class="col-12 col-sm-6 col-xl-3">
          <div class="card h-100 kpi-card border-start-primary shadow-sm">
            <div class="card-body">
              <div class="d-flex align-items-center justify-content-between mb-2">
                <span class="text-uppercase fw-semibold text-muted small">Total PO Spend</span>
                <span class="kpi-icon-circle bg-primary-subtle text-primary">
                  <i class="bi bi-currency-rupee"></i>
                </span>
              </div>
              <h3 class="h2 fw-bold mb-1 text-dark">₹{{ totalPoSpend | number:'1.2-2' }}</h3>
              <p class="small text-muted mb-0">Across {{ state.purchaseOrders.length }} purchase orders</p>
            </div>
          </div>
        </div>

        <div class="col-12 col-sm-6 col-xl-3">
          <div class="card h-100 kpi-card border-start-success shadow-sm">
            <div class="card-body">
              <div class="d-flex align-items-center justify-content-between mb-2">
                <span class="text-uppercase fw-semibold text-muted small">Active Suppliers</span>
                <span class="kpi-icon-circle bg-success-subtle text-success">
                  <i class="bi bi-building-check"></i>
                </span>
              </div>
              <h3 class="h2 fw-bold mb-1 text-dark">{{ activeSuppliersCount }}</h3>
              <p class="small text-muted mb-0">Of {{ state.suppliers.length }} total vendors</p>
            </div>
          </div>
        </div>

        <div class="col-12 col-sm-6 col-xl-3">
          <div class="card h-100 kpi-card border-start-info shadow-sm">
            <div class="card-body">
              <div class="d-flex align-items-center justify-content-between mb-2">
                <span class="text-uppercase fw-semibold text-muted small">Catalog Products</span>
                <span class="kpi-icon-circle bg-info-subtle text-info-emphasis">
                  <i class="bi bi-boxes"></i>
                </span>
              </div>
              <h3 class="h2 fw-bold mb-1 text-dark">{{ state.products.length }}</h3>
              <p class="small text-muted mb-0">{{ totalStockUnits | number }} total units in stock</p>
            </div>
          </div>
        </div>

        <div class="col-12 col-sm-6 col-xl-3">
          <div class="card h-100 kpi-card border-start-warning shadow-sm">
            <div class="card-body">
              <div class="d-flex align-items-center justify-content-between mb-2">
                <span class="text-uppercase fw-semibold text-muted small">Open Pipeline</span>
                <span class="kpi-icon-circle bg-warning-subtle text-warning-emphasis">
                  <i class="bi bi-hourglass-split"></i>
                </span>
              </div>
              <h3 class="h2 fw-bold mb-1 text-dark">{{ pendingRequisitionsCount }} / {{ pendingQuotationsCount }}</h3>
              <p class="small text-muted mb-0">Pending Requisitions / Quotations</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 5 Individual Section Graphs -->
      <div class="row g-4 mb-4">
        <!-- 1. Suppliers -->
        <div class="col-12 col-lg-6">
          <div class="card shadow-sm h-100">
            <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
              <h5 class="fw-bold mb-0 text-dark">
                <i class="bi bi-building text-primary me-2"></i>Suppliers
              </h5>
              <a routerLink="/suppliers" class="btn btn-sm btn-outline-primary">
                Manage ({{ state.suppliers.length }})
              </a>
            </div>
            <div class="card-body">
              <div class="chart-wrapper">
                <canvas #suppliersCanvas></canvas>
              </div>
            </div>
          </div>
        </div>

        <!-- 2. Products -->
        <div class="col-12 col-lg-6">
          <div class="card shadow-sm h-100">
            <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
              <h5 class="fw-bold mb-0 text-dark">
                <i class="bi bi-boxes text-primary me-2"></i>Products
              </h5>
              <a routerLink="/products" class="btn btn-sm btn-outline-primary">
                Manage ({{ state.products.length }})
              </a>
            </div>
            <div class="card-body">
              <div class="chart-wrapper">
                <canvas #productsCanvas></canvas>
              </div>
            </div>
          </div>
        </div>

        <!-- 3. Requisitions -->
        <div class="col-12 col-lg-6">
          <div class="card shadow-sm h-100">
            <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
              <h5 class="fw-bold mb-0 text-dark">
                <i class="bi bi-file-earmark-text text-primary me-2"></i>Requisitions
              </h5>
              <a routerLink="/requisitions" class="btn btn-sm btn-outline-primary">
                Manage ({{ state.requisitions.length }})
              </a>
            </div>
            <div class="card-body">
              <div class="chart-wrapper">
                <canvas #requisitionsCanvas></canvas>
              </div>
            </div>
          </div>
        </div>

        <!-- 4. Quotations -->
        <div class="col-12 col-lg-6">
          <div class="card shadow-sm h-100">
            <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
              <h5 class="fw-bold mb-0 text-dark">
                <i class="bi bi-receipt text-primary me-2"></i>Quotations
              </h5>
              <a routerLink="/quotations" class="btn btn-sm btn-outline-primary">
                Manage ({{ state.quotations.length }})
              </a>
            </div>
            <div class="card-body">
              <div class="chart-wrapper">
                <canvas #quotationsCanvas></canvas>
              </div>
            </div>
          </div>
        </div>

        <!-- 5. Purchase Orders -->
        <div class="col-12">
          <div class="card shadow-sm">
            <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
              <h5 class="fw-bold mb-0 text-dark">
                <i class="bi bi-cart-check text-primary me-2"></i>Purchase Orders
              </h5>
              <a routerLink="/purchase-orders" class="btn btn-sm btn-outline-primary">
                Manage ({{ state.purchaseOrders.length }})
              </a>
            </div>
            <div class="card-body">
              <div class="chart-wrapper">
                <canvas #purchaseOrdersCanvas></canvas>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Tableau Dashboard Overview Section -->
      <div class="card shadow-sm mb-4">
        <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <h5 class="fw-bold mb-0 text-dark">
            <i class="bi bi-grid-1x2-fill text-primary me-2"></i>Tableau Dashboard Overview
          </h5>
          <span class="badge bg-primary-subtle text-primary">DVZ AAT Embed Ready</span>
        </div>
        <div class="card-body">
          <div id="tableau-embed-container" class="tableau-placeholder rounded p-4 text-center">
            <!-- Paste your Tableau Public embed code (div.tableauPlaceholder + script) inside #tableau-embed-container -->
            <i class="bi bi-bar-chart-steps text-primary fs-1 mb-2 d-block"></i>
            <h6 class="fw-bold text-dark mb-1">Tableau Public Visualization Container</h6>
            <p class="small text-muted mb-0">
              Replace this placeholder inside <code>#tableau-embed-container</code> with your Tableau Public embed snippet.
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .border-start-primary { border-left: 4px solid #1e3a8a !important; }
    .border-start-warning { border-left: 4px solid #d97706 !important; }
    .border-start-info { border-left: 4px solid #0284c7 !important; }
    .border-start-success { border-left: 4px solid #16a34a !important; }

    .kpi-icon-circle {
      width: 42px;
      height: 42px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.25rem;
    }

    .kpi-card { transition: transform 0.2s ease; }
    .kpi-card:hover { transform: translateY(-2px); }

    .chart-wrapper {
      position: relative;
      height: 290px;
      width: 100%;
    }

    .tableau-placeholder {
      border: 2px dashed #cbd5e1;
      background-color: #f8fafc;
      min-height: 220px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
  `]
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('suppliersCanvas') suppliersCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('productsCanvas') productsCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('requisitionsCanvas') requisitionsCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('quotationsCanvas') quotationsCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('purchaseOrdersCanvas') purchaseOrdersCanvas?: ElementRef<HTMLCanvasElement>;

  state!: ProcurementStoreState;
  totalPoSpend = 0;
  activeSuppliersCount = 0;
  totalStockUnits = 0;
  pendingRequisitionsCount = 0;
  pendingQuotationsCount = 0;

  private subscription?: Subscription;
  private charts: Record<string, Chart | undefined> = {};
  private viewInitialized = false;

  constructor(
    private localProcurementService: LocalProcurementService,
    private cdr: ChangeDetectorRef
  ) {
    this.state = this.localProcurementService.getSnapshot();
  }

  ngOnInit(): void {
    this.subscription = this.localProcurementService.state$.subscribe((nextState) => {
      this.state = nextState;
      this.recomputeKpis();
      if (this.viewInitialized) {
        this.renderAllCharts();
      }
      this.cdr.markForCheck();
    });
  }

  ngAfterViewInit(): void {
    this.viewInitialized = true;
    this.renderAllCharts();
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
    Object.values(this.charts).forEach((chart) => chart?.destroy());
    this.charts = {};
  }

  resetAllDemoData(): void {
    this.localProcurementService.resetAllDemoData();
  }

  private recomputeKpis(): void {
    this.totalPoSpend = this.state.purchaseOrders.reduce(
      (sum, po) => sum + po.totalAmount,
      0
    );
    this.activeSuppliersCount = this.state.suppliers.filter(
      (s) => s.status === 'Active'
    ).length;
    this.totalStockUnits = this.state.products.reduce(
      (sum, p) => sum + p.stockQuantity,
      0
    );
    this.pendingRequisitionsCount = this.state.requisitions.filter(
      (r) => r.status === 'Pending'
    ).length;
    this.pendingQuotationsCount = this.state.quotations.filter(
      (q) => q.status === 'Pending'
    ).length;
  }

  private renderAllCharts(): void {
    this.renderSuppliersChart();
    this.renderProductsChart();
    this.renderRequisitionsChart();
    this.renderQuotationsChart();
    this.renderPurchaseOrdersChart();
  }

  private upsertChart(
    key: string,
    canvasRef: ElementRef<HTMLCanvasElement> | undefined,
    configFactory: () => ChartConfiguration
  ): void {
    const canvas = canvasRef?.nativeElement;
    if (!canvas) {
      return;
    }

    const existing = this.charts[key];
    const nextConfig = configFactory();
    if (existing) {
      existing.data.labels = nextConfig.data.labels;
      existing.data.datasets = nextConfig.data.datasets;
      existing.update();
      return;
    }

    this.charts[key] = new Chart(canvas, nextConfig);
  }

  private renderSuppliersChart(): void {
    const counts = PROCUREMENT_CATEGORIES.map(
      (cat) => this.state.suppliers.filter((s) => s.category === cat).length
    );

    this.upsertChart('suppliers', this.suppliersCanvas, () => ({
      type: 'bar',
      data: {
        labels: PROCUREMENT_CATEGORIES,
        datasets: [
          {
            label: 'Suppliers Count',
            data: counts,
            backgroundColor: CATEGORY_COLORS,
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, ticks: { stepSize: 1 } }
        }
      }
    }));
  }

  private renderProductsChart(): void {
    const stockTotals = PROCUREMENT_CATEGORIES.map((cat) =>
      this.state.products
        .filter((p) => p.category === cat)
        .reduce((sum, p) => sum + p.stockQuantity, 0)
    );

    this.upsertChart('products', this.productsCanvas, () => ({
      type: 'bar',
      data: {
        labels: PROCUREMENT_CATEGORIES,
        datasets: [
          {
            label: 'Stock Quantity',
            data: stockTotals,
            backgroundColor: CATEGORY_COLORS,
            borderRadius: 6
          }
        ]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { beginAtZero: true }
        }
      }
    }));
  }

  private renderRequisitionsChart(): void {
    const statuses = ['Pending', 'Approved', 'Fulfilled', 'Rejected'] as const;
    const counts = statuses.map(
      (st) => this.state.requisitions.filter((r) => r.status === st).length
    );

    this.upsertChart('requisitions', this.requisitionsCanvas, () => ({
      type: 'doughnut',
      data: {
        labels: [...statuses],
        datasets: [
          {
            data: counts,
            backgroundColor: ['#f59e0b', '#0284c7', '#16a34a', '#dc2626'],
            borderWidth: 2,
            borderColor: '#ffffff'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom' } }
      }
    }));
  }

  private renderQuotationsChart(): void {
    const statuses = ['Pending', 'Accepted', 'Rejected'] as const;
    const amounts = statuses.map((st) =>
      this.state.quotations
        .filter((q) => q.status === st)
        .reduce((sum, q) => sum + q.quotedAmount, 0)
    );

    this.upsertChart('quotations', this.quotationsCanvas, () => ({
      type: 'bar',
      data: {
        labels: [...statuses],
        datasets: [
          {
            label: 'Quoted Value (₹)',
            data: amounts,
            backgroundColor: ['#f59e0b', '#16a34a', '#dc2626'],
            borderRadius: 6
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
    }));
  }

  private renderPurchaseOrdersChart(): void {
    const monthlySpend = new Array<number>(12).fill(0);
    for (const po of this.state.purchaseOrders) {
      const month = Number(po.orderDate.split('-')[1]);
      if (month >= 1 && month <= 12) {
        monthlySpend[month - 1] += po.totalAmount;
      }
    }

    this.upsertChart('purchaseOrders', this.purchaseOrdersCanvas, () => ({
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
    }));
  }
}
