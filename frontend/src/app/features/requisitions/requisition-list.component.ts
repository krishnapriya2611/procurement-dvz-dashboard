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
  LocalRequisition,
  NewRequisitionInput,
  RequisitionPriority,
  RequisitionStatus
} from '../../core/services/local-procurement.service';

Chart.register(...registerables);

@Component({
  selector: 'app-requisition-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="requisitions-container">
      <!-- Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 pb-2 border-bottom">
        <div>
          <h2 class="h3 fw-bold text-dark mb-1">
            <i class="bi bi-file-earmark-text text-primary me-2"></i>Requisitions
          </h2>
          <p class="text-muted small mb-0">
            Create, review, and track departmental purchase requests in standalone localStorage.
          </p>
        </div>
        <span class="badge bg-primary-subtle text-primary fs-6">{{ requisitions.length }} Requisitions</span>
      </div>

      <!-- Live Requisitions Chart -->
      <div class="card shadow-sm mb-4">
        <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <h5 class="fw-bold mb-0 text-dark">
            <i class="bi bi-pie-chart-fill text-primary me-2"></i>Requisitions
          </h5>
          <span class="badge bg-light text-secondary border">By Status</span>
        </div>
        <div class="card-body">
          <div class="chart-wrapper">
            <canvas #requisitionsChartCanvas></canvas>
          </div>
        </div>
      </div>

      <!-- Add Requisition Form -->
      <div class="card shadow-sm mb-4">
        <div class="card-header bg-white py-3">
          <h5 class="fw-bold mb-0 text-dark">
            <i class="bi bi-plus-circle-fill text-primary me-2"></i>Add New Requisition
          </h5>
        </div>
        <div class="card-body">
          <form (ngSubmit)="onAddRequisition()" #reqForm="ngForm" class="row g-3">
            <div class="col-12 col-md-4">
              <label class="form-label small fw-semibold">Department</label>
              <input
                type="text"
                name="department"
                class="form-control form-control-sm"
                [(ngModel)]="newRequisition.department"
                placeholder="e.g. Production & Press Shop"
                required
              />
            </div>
            <div class="col-12 col-md-4">
              <label class="form-label small fw-semibold">Requested By</label>
              <input
                type="text"
                name="requestedBy"
                class="form-control form-control-sm"
                [(ngModel)]="newRequisition.requestedBy"
                placeholder="e.g. Amitabh Roy"
                required
              />
            </div>
            <div class="col-6 col-md-4">
              <label class="form-label small fw-semibold">Request Date</label>
              <input
                type="date"
                name="requestDate"
                class="form-control form-control-sm"
                [(ngModel)]="newRequisition.requestDate"
                required
              />
            </div>
            <div class="col-6 col-md-4">
              <label class="form-label small fw-semibold">Priority</label>
              <select
                name="priority"
                class="form-select form-select-sm"
                [(ngModel)]="newRequisition.priority"
                required
              >
                <option *ngFor="let p of priorities" [value]="p">{{ p }}</option>
              </select>
            </div>
            <div class="col-6 col-md-4">
              <label class="form-label small fw-semibold">Status</label>
              <select
                name="status"
                class="form-select form-select-sm"
                [(ngModel)]="newRequisition.status"
                required
              >
                <option *ngFor="let st of statuses" [value]="st">{{ st }}</option>
              </select>
            </div>
            <div class="col-6 col-md-4">
              <label class="form-label small fw-semibold">Estimated Total (₹)</label>
              <input
                type="number"
                name="estimatedTotal"
                min="0"
                step="0.01"
                class="form-control form-control-sm"
                [(ngModel)]="newRequisition.estimatedTotal"
                required
              />
            </div>
            <div class="col-12 d-flex justify-content-end">
              <button
                type="submit"
                class="btn btn-primary btn-sm px-4 fw-semibold"
                [disabled]="!reqForm.form.valid"
              >
                <i class="bi bi-plus-lg me-1"></i>Add Requisition
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Filter & Table -->
      <div class="card shadow-sm">
        <div class="card-header bg-white py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <h5 class="fw-bold mb-0 text-dark">Requisitions List</h5>
          <div class="d-flex flex-wrap gap-2">
            <input
              type="text"
              class="form-control form-control-sm w-auto"
              placeholder="Search dept or requester..."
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
                <th class="small text-uppercase text-muted">Req #</th>
                <th class="small text-uppercase text-muted">Department</th>
                <th class="small text-uppercase text-muted">Requested By</th>
                <th class="small text-uppercase text-muted">Request Date</th>
                <th class="small text-uppercase text-muted">Priority</th>
                <th class="small text-uppercase text-muted text-end">Estimated Total</th>
                <th class="small text-uppercase text-muted">Status</th>
                <th class="small text-uppercase text-muted text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let r of filteredRequisitions">
                <td class="fw-semibold text-primary text-nowrap">{{ r.requisitionNumber }}</td>
                <td class="fw-semibold text-dark">{{ r.department }}</td>
                <td>{{ r.requestedBy }}</td>
                <td class="text-muted small text-nowrap">{{ r.requestDate }}</td>
                <td>
                  <span
                    class="badge"
                    [ngClass]="
                      r.priority === 'High'
                        ? 'bg-danger-subtle text-danger'
                        : r.priority === 'Medium'
                          ? 'bg-warning-subtle text-warning-emphasis'
                          : 'bg-light text-dark border'
                    "
                  >
                    {{ r.priority }}
                  </span>
                </td>
                <td class="text-end fw-semibold text-nowrap">₹{{ r.estimatedTotal | number:'1.2-2' }}</td>
                <td>
                  <span class="badge" [ngClass]="getStatusBadgeClass(r.status)">{{ r.status }}</span>
                </td>
                <td class="text-center">
                  <button
                    type="button"
                    class="btn btn-outline-danger btn-sm"
                    title="Delete requisition"
                    (click)="deleteRequisition(r.id)"
                  >
                    <i class="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
              <tr *ngIf="filteredRequisitions.length === 0">
                <td colspan="8" class="text-center py-4 text-muted">No requisitions match the current filter.</td>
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
export class RequisitionListComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('requisitionsChartCanvas') chartCanvas?: ElementRef<HTMLCanvasElement>;

  requisitions: LocalRequisition[] = [];
  searchKeyword = '';
  statusFilter: 'ALL' | RequisitionStatus = 'ALL';

  readonly priorities: RequisitionPriority[] = ['High', 'Medium', 'Low'];
  readonly statuses: RequisitionStatus[] = ['Pending', 'Approved', 'Fulfilled', 'Rejected'];
  newRequisition: NewRequisitionInput = this.createEmptyForm();

  private subscription?: Subscription;
  private chart?: Chart;
  private viewInitialized = false;

  constructor(
    private localProcurementService: LocalProcurementService,
    private cdr: ChangeDetectorRef
  ) {}

  get filteredRequisitions(): LocalRequisition[] {
    const q = this.searchKeyword.trim().toLowerCase();
    return this.requisitions.filter((r) => {
      const matchesStatus = this.statusFilter === 'ALL' || r.status === this.statusFilter;
      const matchesQuery =
        !q ||
        r.department.toLowerCase().includes(q) ||
        r.requestedBy.toLowerCase().includes(q) ||
        r.requisitionNumber.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }

  ngOnInit(): void {
    this.subscription = this.localProcurementService.requisitions$.subscribe((items) => {
      this.requisitions = items;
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

  onAddRequisition(): void {
    if (!this.newRequisition.department.trim() || !this.newRequisition.requestedBy.trim()) {
      return;
    }
    this.localProcurementService.addRequisition(this.newRequisition);
    this.newRequisition = this.createEmptyForm();
  }

  deleteRequisition(id: number): void {
    this.localProcurementService.deleteRequisition(id);
  }

  getStatusBadgeClass(status: RequisitionStatus): string {
    switch (status) {
      case 'Fulfilled':
        return 'bg-success-subtle text-success';
      case 'Approved':
        return 'bg-info-subtle text-info-emphasis';
      case 'Pending':
        return 'bg-warning-subtle text-warning-emphasis';
      case 'Rejected':
        return 'bg-danger-subtle text-danger';
    }
  }

  private createEmptyForm(): NewRequisitionInput {
    return {
      department: '',
      requestedBy: '',
      requestDate: new Date().toISOString().split('T')[0],
      priority: 'Medium',
      status: 'Pending',
      estimatedTotal: 25000
    };
  }

  private renderChart(): void {
    const canvas = this.chartCanvas?.nativeElement;
    if (!canvas) {
      return;
    }

    const counts = this.statuses.map(
      (st) => this.requisitions.filter((r) => r.status === st).length
    );

    if (this.chart) {
      this.chart.data.labels = this.statuses;
      this.chart.data.datasets[0].data = counts;
      this.chart.update();
      return;
    }

    this.chart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: this.statuses,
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
    });
  }
}
