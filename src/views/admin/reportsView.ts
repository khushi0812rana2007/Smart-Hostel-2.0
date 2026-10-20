/**
 * Smart Hostel Management System - Reports & Analytics Export
 */

import { dataService } from '../../services/dataService';
import { formatCurrency, formatDate } from '../../utils/helpers';

export function renderReportsView(): string {
  const students = dataService.getStudents();
  const rooms = dataService.getRooms();
  const complaints = dataService.getComplaints();
  const fees = dataService.getFeePayments();

  return `
    <div class="container-fluid p-3 p-md-4" id="reportsContainer">
      <!-- Breadcrumb & Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><a href="#dashboard" class="nav-link-route" data-route="dashboard">Warden Home</a></li>
              <li class="breadcrumb-item active" aria-current="page">Reports & Exports</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <i class="bi bi-file-earmark-bar-graph-fill text-primary"></i> Administrative Reports & Data Export
          </h3>
          <p class="text-muted small mb-0">Generate CSV exports, accreditation audits and institutional compliance data feeds</p>
        </div>
      </div>

      <!-- Export Cards Grid -->
      <div class="row g-4 mb-4">
        <!-- Student Directory Export -->
        <div class="col-md-6 col-xl-3">
          <div class="card border-0 shadow-sm bg-white p-4 h-100 d-flex flex-column">
            <div class="d-flex align-items-center gap-3 mb-3">
              <div class="p-3 bg-primary bg-opacity-10 text-primary rounded">
                <i class="bi bi-people-fill fs-3"></i>
              </div>
              <div>
                <h5 class="fw-bold text-dark mb-0">Student Registry</h5>
                <small class="text-muted">${students.length} Total Records</small>
              </div>
            </div>
            <p class="small text-secondary mb-4 flex-grow-1">
              Full resident census including academic branch, semester, allocated room/bed, emergency contact numbers, and blood group.
            </p>
            <button type="button" class="btn btn-outline-primary btn-sm fw-semibold w-100 export-data-btn" data-type="students">
              <i class="bi bi-download me-1"></i>Export Students CSV
            </button>
          </div>
        </div>

        <!-- Room Inventory Export -->
        <div class="col-md-6 col-xl-3">
          <div class="card border-0 shadow-sm bg-white p-4 h-100 d-flex flex-column">
            <div class="d-flex align-items-center gap-3 mb-3">
              <div class="p-3 bg-success bg-opacity-10 text-success rounded">
                <i class="bi bi-door-closed-fill fs-3"></i>
              </div>
              <div>
                <h5 class="fw-bold text-dark mb-0">Room Inventory</h5>
                <small class="text-muted">${rooms.length} Total Rooms</small>
              </div>
            </div>
            <p class="small text-secondary mb-4 flex-grow-1">
              Hostel blocks, floor breakdown, room capacity, current occupancy, and available vacant berths list.
            </p>
            <button type="button" class="btn btn-outline-success btn-sm fw-semibold w-100 export-data-btn" data-type="rooms">
              <i class="bi bi-download me-1"></i>Export Rooms CSV
            </button>
          </div>
        </div>

        <!-- Complaints Export -->
        <div class="col-md-6 col-xl-3">
          <div class="card border-0 shadow-sm bg-white p-4 h-100 d-flex flex-column">
            <div class="d-flex align-items-center gap-3 mb-3">
              <div class="p-3 bg-warning bg-opacity-10 text-warning rounded">
                <i class="bi bi-tools fs-3"></i>
              </div>
              <div>
                <h5 class="fw-bold text-dark mb-0">Maintenance Tickets</h5>
                <small class="text-muted">${complaints.length} Total Issues</small>
              </div>
            </div>
            <p class="small text-secondary mb-4 flex-grow-1">
              Ticket logs, category breakdown, technician assignments, resolution turnaround timestamps, and remarks.
            </p>
            <button type="button" class="btn btn-outline-warning text-dark btn-sm fw-semibold w-100 export-data-btn" data-type="complaints">
              <i class="bi bi-download me-1"></i>Export Complaints CSV
            </button>
          </div>
        </div>

        <!-- Fee Ledger Export -->
        <div class="col-md-6 col-xl-3">
          <div class="card border-0 shadow-sm bg-white p-4 h-100 d-flex flex-column">
            <div class="d-flex align-items-center gap-3 mb-3">
              <div class="p-3 bg-dark bg-opacity-10 text-dark rounded">
                <i class="bi bi-cash-stack fs-3"></i>
              </div>
              <div>
                <h5 class="fw-bold text-dark mb-0">Fee Collections</h5>
                <small class="text-muted">${fees.length} Total Ledgers</small>
              </div>
            </div>
            <p class="small text-secondary mb-4 flex-grow-1">
              Financial auditing file containing invoiced fee amounts, transaction IDs, payment methods, and pending dues.
            </p>
            <button type="button" class="btn btn-outline-dark btn-sm fw-semibold w-100 export-data-btn" data-type="fees">
              <i class="bi bi-download me-1"></i>Export Finance CSV
            </button>
          </div>
        </div>
      </div>

      <!-- JSON Master Data Backup -->
      <div class="card border-0 shadow-sm bg-white">
        <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
          <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-database-down text-primary me-2"></i>Complete Database JSON Backup</h6>
          <span class="badge bg-light text-muted border">Instant Restore Ready</span>
        </div>
        <div class="card-body p-4">
          <div class="row align-items-center g-3">
            <div class="col-md-9">
              <h6 class="fw-bold text-dark mb-1">Download Entire Hostel System State</h6>
              <p class="small text-muted mb-0">
                Exports all entities (Hostels, Rooms, Beds, Students, Complaints, Gate Passes, Leaves, Fees, Mess Menus, Visitors) as a structured JSON object compatible with MySQL ingestion scripts.
              </p>
            </div>
            <div class="col-md-3 text-md-end">
              <button type="button" class="btn btn-primary btn-sm fw-bold w-100 export-json-backup-btn">
                <i class="bi bi-filetype-json me-1"></i>Download JSON Dump
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
