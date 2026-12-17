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
  LocalQuotation,
  NewQuotationInput,
  QuotationStatus
} from '../../core/services/local-procurement.service';

Chart.register(...registerables);

@Component({
  selector: 'app-quotation-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="quotations-container">
      <!-- Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 pb-2 border-bottom">
        <div>
          <h2 class="h3 fw-bold text-dark mb-1">
            <i class="bi bi-receipt text-primary me-2"></i>Quotations
          </h2>
          <p class="text-muted small mb-0">
            Evaluate vendor bids, quoted amounts, delivery lead times, and validity dates in localStorage.
          </p>
        </div>
        <span class="badge bg-primary-subtle text-primary fs-6">{{ quotations.length }} Quotations</span>
      </div>

      <!-- Live Quotations Chart -->
      <div class="card shadow-sm mb-4">
        <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <h5 class="fw-bold mb-0 text-dark">
            <i class="bi bi-bar-chart-fill text-primary me-2"></i>Quotations
          </h5>
          <span class="badge bg-light text-secondary border">Quoted Value by Status (₹)</span>
        </div>
        <div class="card-body">
          <div class="chart-wrapper">
            <canvas #quotationsChartCanvas></canvas>
          </div>
        </div>
      </div>

      <!-- Add Quotation Form -->
      <div class="card shadow-sm mb-4">
        <div class="card-header bg-white py-3">
          <h5 class="fw-bold mb-0 text-dark">
            <i class="bi bi-plus-circle-fill text-primary me-2"></i>Add New Quotation
          </h5>
        </div>
        <div class="card-body">
          <form (ngSubmit)="onAddQuotation()" #qtForm="ngForm" class="row g-3">
            <div class="col-12 col-md-4">
              <label class="form-label small fw-semibold">Supplier</label>
              <input
                type="text"
                name="supplier"
                class="form-control form-control-sm"
                list="qtSupplierOptions"
                [(ngModel)]="newQuotation.supplier"
                placeholder="Select or enter supplier"
                required
              />
              <datalist id="qtSupplierOptions">
                <option *ngFor="let s of supplierOptions" [value]="s"></option>
              </datalist>
            </div>
            <div class="col-12 col-md-4">
              <label class="form-label small fw-semibold">Product / Requisition Reference</label>
              <input
                type="text"
                name="reference"
                class="form-control form-control-sm"
                [(ngModel)]="newQuotation.reference"
                placeholder="e.g. REQ-2026-008 / Servo Valves"
                required
              />
            </div>
            <div class="col-6 col-md-4">
              <label class="form-label small fw-semibold">Quoted Amount (₹)</label>
              <input
                type="number"
                name="quotedAmount"
                min="0"
                step="0.01"
                class="form-control form-control-sm"
                [(ngModel)]="newQuotation.quotedAmount"
                required
              />
            </div>
            <div class="col-6 col-md-4">
              <label class="form-label small fw-semibold">Delivery Days</label>
              <input
                type="number"
                name="deliveryDays"
                min="1"
                class="form-control form-control-sm"
                [(ngModel)]="newQuotation.deliveryDays"
                required
              />
            </div>
            <div class="col-6 col-md-4">
              <label class="form-label small fw-semibold">Validity Date</label>
              <input
                type="date"
                name="validityDate"
                class="form-control form-control-sm"
                [(ngModel)]="newQuotation.validityDate"
                required
              />
            </div>
            <div class="col-6 col-md-4">
              <label class="form-label small fw-semibold">Status</label>
              <select
                name="status"
                class="form-select form-select-sm"
                [(ngModel)]="newQuotation.status"
                required
              >
                <option *ngFor="let st of statuses" [value]="st">{{ st }}</option>
              </select>
            </div>
            <div class="col-12 d-flex justify-content-end">
              <button
                type="submit"
                class="btn btn-primary btn-sm px-4 fw-semibold"
                [disabled]="!qtForm.form.valid"
              >
                <i class="bi bi-plus-lg me-1"></i>Add Quotation
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Filter & Table -->
      <div class="card shadow-sm">
        <div class="card-header bg-white py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <h5 class="fw-bold mb-0 text-dark">Quotations Register</h5>
          <div class="d-flex flex-wrap gap-2">
            <input
              type="text"
              class="form-control form-control-sm w-auto"
              placeholder="Search supplier or ref..."
              [(ngModel)]="searchKeyword"
            />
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
                <th class="small text-uppercase text-muted">Quote #</th>
                <th class="small text-uppercase text-muted">Supplier</th>
                <th class="small text-uppercase text-muted">Reference</th>
                <th class="small text-uppercase text-muted text-end">Quoted Amount</th>
                <th class="small text-uppercase text-muted text-center">Lead Time</th>
                <th class="small text-uppercase text-muted">Valid Until</th>
                <th class="small text-uppercase text-muted">Status</th>
                <th class="small text-uppercase text-muted text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let q of filteredQuotations">
                <td class="fw-semibold text-primary text-nowrap">{{ q.quotationNumber }}</td>
                <td class="fw-semibold text-dark">{{ q.supplier }}</td>
                <td>{{ q.reference }}</td>
                <td class="text-end fw-semibold text-nowrap">₹{{ q.quotedAmount | number:'1.2-2' }}</td>
                <td class="text-center">{{ q.deliveryDays }} days</td>
                <td class="text-muted small text-nowrap">{{ q.validityDate }}</td>
                <td>
                  <span class="badge" [ngClass]="getStatusBadgeClass(q.status)">{{ q.status }}</span>
                </td>
                <td class="text-center">
                  <button
                    type="button"
                    class="btn btn-outline-danger btn-sm"
                    title="Delete quotation"
                    (click)="deleteQuotation(q.id)"
                  >
                    <i class="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
              <tr *ngIf="filteredQuotations.length === 0">
                <td colspan="8" class="text-center py-4 text-muted">No quotations match the current filter.</td>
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
export class QuotationListComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('quotationsChartCanvas') chartCanvas?: ElementRef<HTMLCanvasElement>;

  quotations: LocalQuotation[] = [];
  supplierOptions: string[] = [];
  searchKeyword = '';
  statusFilter: 'ALL' | QuotationStatus = 'ALL';

  readonly statuses: QuotationStatus[] = ['Pending', 'Accepted', 'Rejected'];
  newQuotation: NewQuotationInput = this.createEmptyForm();

  private subscription?: Subscription;
  private chart?: Chart;
  private viewInitialized = false;

  constructor(
    private localProcurementService: LocalProcurementService,
    private cdr: ChangeDetectorRef
  ) {}

  get filteredQuotations(): LocalQuotation[] {
    const q = this.searchKeyword.trim().toLowerCase();
    return this.quotations.filter((item) => {
      const matchesStatus = this.statusFilter === 'ALL' || item.status === this.statusFilter;
      const matchesQuery =
        !q ||
        item.supplier.toLowerCase().includes(q) ||
        item.reference.toLowerCase().includes(q) ||
        item.quotationNumber.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }

  ngOnInit(): void {
    this.subscription = this.localProcurementService.state$.subscribe((state) => {
      this.quotations = state.quotations;
      this.supplierOptions = state.suppliers.map((s) => s.name);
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

  onAddQuotation(): void {
    if (!this.newQuotation.supplier.trim() || !this.newQuotation.reference.trim()) {
      return;
    }
    this.localProcurementService.addQuotation(this.newQuotation);
    this.newQuotation = this.createEmptyForm();
  }

  deleteQuotation(id: number): void {
    this.localProcurementService.deleteQuotation(id);
  }

  getStatusBadgeClass(status: QuotationStatus): string {
    switch (status) {
      case 'Accepted':
        return 'bg-success-subtle text-success';
      case 'Pending':
        return 'bg-warning-subtle text-warning-emphasis';
      case 'Rejected':
        return 'bg-danger-subtle text-danger';
    }
  }

  private createEmptyForm(): NewQuotationInput {
    return {
      supplier: '',
      reference: '',
      quotedAmount: 50000,
      deliveryDays: 7,
      validityDate: new Date().toISOString().split('T')[0],
      status: 'Pending'
    };
  }

  private renderChart(): void {
    const canvas = this.chartCanvas?.nativeElement;
    if (!canvas) {
      return;
    }

    const amounts = this.statuses.map((st) =>
      this.quotations
        .filter((q) => q.status === st)
        .reduce((sum, q) => sum + q.quotedAmount, 0)
    );

    if (this.chart) {
      this.chart.data.labels = this.statuses;
      this.chart.data.datasets[0].data = amounts;
      this.chart.update();
      return;
    }

    this.chart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: this.statuses,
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
    });
  }
}
