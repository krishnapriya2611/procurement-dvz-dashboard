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
  LocalSupplier,
  NewSupplierInput,
  PROCUREMENT_CATEGORIES,
  ProcurementCategory,
  SupplierStatus
} from '../../core/services/local-procurement.service';

Chart.register(...registerables);

@Component({
  selector: 'app-supplier-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="suppliers-container">
      <!-- Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 pb-2 border-bottom">
        <div>
          <h2 class="h3 fw-bold text-dark mb-1">
            <i class="bi bi-building text-primary me-2"></i>Suppliers
          </h2>
          <p class="text-muted small mb-0">
            Manage verified vendors, ratings, categories, and operational status in standalone localStorage.
          </p>
        </div>
        <span class="badge bg-primary-subtle text-primary fs-6">{{ suppliers.length }} Suppliers</span>
      </div>

      <!-- Live Suppliers Chart -->
      <div class="card shadow-sm mb-4">
        <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <h5 class="fw-bold mb-0 text-dark">
            <i class="bi bi-bar-chart-fill text-primary me-2"></i>Suppliers
          </h5>
          <span class="badge bg-light text-secondary border">By Category</span>
        </div>
        <div class="card-body">
          <div class="chart-wrapper">
            <canvas #suppliersChartCanvas></canvas>
          </div>
        </div>
      </div>

      <!-- Add Supplier Form -->
      <div class="card shadow-sm mb-4">
        <div class="card-header bg-white py-3">
          <h5 class="fw-bold mb-0 text-dark">
            <i class="bi bi-plus-circle-fill text-primary me-2"></i>Add New Supplier
          </h5>
        </div>
        <div class="card-body">
          <form (ngSubmit)="onAddSupplier()" #supplierForm="ngForm" class="row g-3">
            <div class="col-12 col-md-4">
              <label class="form-label small fw-semibold">Company Name</label>
              <input
                type="text"
                name="name"
                class="form-control form-control-sm"
                [(ngModel)]="newSupplier.name"
                placeholder="e.g. Bharat Forge Precision Ltd"
                required
              />
            </div>
            <div class="col-12 col-md-4">
              <label class="form-label small fw-semibold">Contact Person</label>
              <input
                type="text"
                name="contactPerson"
                class="form-control form-control-sm"
                [(ngModel)]="newSupplier.contactPerson"
                placeholder="e.g. Rahul Deshpande"
                required
              />
            </div>
            <div class="col-12 col-md-4">
              <label class="form-label small fw-semibold">Email</label>
              <input
                type="email"
                name="email"
                class="form-control form-control-sm"
                [(ngModel)]="newSupplier.email"
                placeholder="vendor@company.com"
                required
              />
            </div>
            <div class="col-6 col-md-3">
              <label class="form-label small fw-semibold">Phone</label>
              <input
                type="text"
                name="phone"
                class="form-control form-control-sm"
                [(ngModel)]="newSupplier.phone"
                placeholder="+91-20-12345678"
                required
              />
            </div>
            <div class="col-6 col-md-2">
              <label class="form-label small fw-semibold">City</label>
              <input
                type="text"
                name="city"
                class="form-control form-control-sm"
                [(ngModel)]="newSupplier.city"
                placeholder="Pune"
                required
              />
            </div>
            <div class="col-6 col-md-3">
              <label class="form-label small fw-semibold">Category</label>
              <select
                name="category"
                class="form-select form-select-sm"
                [(ngModel)]="newSupplier.category"
                required
              >
                <option *ngFor="let cat of categories" [value]="cat">{{ cat }}</option>
              </select>
            </div>
            <div class="col-3 col-md-2">
              <label class="form-label small fw-semibold">Rating (1-5)</label>
              <input
                type="number"
                name="rating"
                min="1"
                max="5"
                step="0.1"
                class="form-control form-control-sm"
                [(ngModel)]="newSupplier.rating"
                required
              />
            </div>
            <div class="col-3 col-md-2">
              <label class="form-label small fw-semibold">Status</label>
              <select
                name="status"
                class="form-select form-select-sm"
                [(ngModel)]="newSupplier.status"
                required
              >
                <option *ngFor="let st of statuses" [value]="st">{{ st }}</option>
              </select>
            </div>
            <div class="col-12 d-flex justify-content-end">
              <button
                type="submit"
                class="btn btn-primary btn-sm px-4 fw-semibold"
                [disabled]="!supplierForm.form.valid"
              >
                <i class="bi bi-plus-lg me-1"></i>Add Supplier
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Filter & Table -->
      <div class="card shadow-sm">
        <div class="card-header bg-white py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <h5 class="fw-bold mb-0 text-dark">Suppliers Directory</h5>
          <div class="d-flex flex-wrap gap-2">
            <input
              type="text"
              class="form-control form-control-sm w-auto"
              placeholder="Search name or city..."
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
                <th class="small text-uppercase text-muted">Code</th>
                <th class="small text-uppercase text-muted">Supplier Name</th>
                <th class="small text-uppercase text-muted">Category</th>
                <th class="small text-uppercase text-muted">Contact</th>
                <th class="small text-uppercase text-muted">City</th>
                <th class="small text-uppercase text-muted text-center">Rating</th>
                <th class="small text-uppercase text-muted">Status</th>
                <th class="small text-uppercase text-muted text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let s of filteredSuppliers">
                <td class="fw-semibold text-primary text-nowrap">{{ s.supplierCode }}</td>
                <td>
                  <div class="fw-semibold text-dark">{{ s.name }}</div>
                  <div class="small text-muted">{{ s.email }}</div>
                </td>
                <td><span class="badge bg-light text-dark border">{{ s.category }}</span></td>
                <td>
                  <div>{{ s.contactPerson }}</div>
                  <div class="small text-muted">{{ s.phone }}</div>
                </td>
                <td>{{ s.city }}</td>
                <td class="text-center">
                  <span class="badge bg-warning-subtle text-warning-emphasis">
                    <i class="bi bi-star-fill me-1"></i>{{ s.rating | number:'1.1-1' }}
                  </span>
                </td>
                <td>
                  <span
                    class="badge"
                    [ngClass]="s.status === 'Active' ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'"
                  >
                    {{ s.status }}
                  </span>
                </td>
                <td class="text-center">
                  <button
                    type="button"
                    class="btn btn-outline-danger btn-sm"
                    title="Delete supplier"
                    (click)="deleteSupplier(s.id)"
                  >
                    <i class="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
              <tr *ngIf="filteredSuppliers.length === 0">
                <td colspan="8" class="text-center py-4 text-muted">No suppliers match the current filter.</td>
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
export class SupplierListComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('suppliersChartCanvas') chartCanvas?: ElementRef<HTMLCanvasElement>;

  suppliers: LocalSupplier[] = [];
  searchKeyword = '';
  categoryFilter: 'ALL' | ProcurementCategory = 'ALL';

  readonly categories = PROCUREMENT_CATEGORIES;
  readonly statuses: SupplierStatus[] = ['Active', 'Inactive'];
  newSupplier: NewSupplierInput = this.createEmptyForm();

  private subscription?: Subscription;
  private chart?: Chart;
  private viewInitialized = false;

  constructor(
    private localProcurementService: LocalProcurementService,
    private cdr: ChangeDetectorRef
  ) {}

  get filteredSuppliers(): LocalSupplier[] {
    const q = this.searchKeyword.trim().toLowerCase();
    return this.suppliers.filter((s) => {
      const matchesCat = this.categoryFilter === 'ALL' || s.category === this.categoryFilter;
      const matchesQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q) ||
        s.supplierCode.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }

  ngOnInit(): void {
    this.subscription = this.localProcurementService.suppliers$.subscribe((items) => {
      this.suppliers = items;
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

  onAddSupplier(): void {
    if (!this.newSupplier.name.trim()) {
      return;
    }
    this.localProcurementService.addSupplier(this.newSupplier);
    this.newSupplier = this.createEmptyForm();
  }

  deleteSupplier(id: number): void {
    this.localProcurementService.deleteSupplier(id);
  }

  private createEmptyForm(): NewSupplierInput {
    return {
      name: '',
      contactPerson: '',
      email: '',
      phone: '',
      city: '',
      rating: 4.5,
      category: 'Mechanical',
      status: 'Active'
    };
  }

  private renderChart(): void {
    const canvas = this.chartCanvas?.nativeElement;
    if (!canvas) {
      return;
    }

    const counts = this.categories.map(
      (cat) => this.suppliers.filter((s) => s.category === cat).length
    );

    if (this.chart) {
      this.chart.data.labels = this.categories;
      this.chart.data.datasets[0].data = counts;
      this.chart.update();
      return;
    }

    this.chart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: this.categories,
        datasets: [
          {
            label: 'Suppliers',
            data: counts,
            backgroundColor: ['#1e3a8a', '#0284c7', '#0d9488', '#d97706', '#7c3aed'],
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
    });
  }
}
