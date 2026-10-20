/**
 * Smart Hostel Management System - Admin Complaints Desk
 */

import { dataService } from '../../services/dataService';
import { formatDate, escapeHtml, getComplaintStatusBadge, getPriorityBadge } from '../../utils/helpers';
import { openAppModal } from '../../components/modal';
import { ComplaintStatus } from '../../types';

export function renderAdminComplaintsView(filterStatus: string = 'ALL', filterCategory: string = 'ALL'): string {
  let complaints = dataService.getComplaints();

  if (filterStatus !== 'ALL') {
    complaints = complaints.filter((c) => c.status === filterStatus);
  }

  if (filterCategory !== 'ALL') {
    complaints = complaints.filter((c) => c.category === filterCategory);
  }

  const allCount = dataService.getComplaints().length;
  const pendingCount = dataService.getComplaints().filter((c) => c.status === 'SUBMITTED' || c.status === 'UNDER REVIEW').length;
  const inProgressCount = dataService.getComplaints().filter((c) => c.status === 'ASSIGNED' || c.status === 'IN PROGRESS').length;
  const resolvedCount = dataService.getComplaints().filter((c) => c.status === 'RESOLVED' || c.status === 'CLOSED').length;

  return `
    <div class="container-fluid p-3 p-md-4" id="adminComplaintsContainer">
      <!-- Breadcrumb & Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><a href="#dashboard" class="nav-link-route" data-route="dashboard">Warden Home</a></li>
              <li class="breadcrumb-item active" aria-current="page">Complaints Desk</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <i class="bi bi-tools text-primary"></i> Complaints Desk & Work Order Management
          </h3>
          <p class="text-muted small mb-0">Assign work orders to campus technicians, track SLA deadlines and enter resolution logs</p>
        </div>
        <a href="#complaint-heatmap" class="btn btn-outline-danger btn-sm nav-link-route" data-route="complaint-heatmap">
          <i class="bi bi-bar-chart-steps me-1"></i>View Complaint Heatmap
        </a>
      </div>

      <!-- Quick Metrics Cards -->
      <div class="row g-3 mb-4">
        <div class="col-sm-6 col-md-3">
          <div class="card border-0 shadow-sm bg-white p-3 h-100">
            <span class="text-muted small fw-bold">TOTAL LOGGED</span>
            <h3 class="fw-bold text-dark mb-0 mt-1">${allCount}</h3>
            <small class="text-muted">Tickets in system</small>
          </div>
        </div>
        <div class="col-sm-6 col-md-3">
          <div class="card border-0 shadow-sm bg-white p-3 h-100">
            <span class="text-muted small fw-bold">AWAITING REVIEW</span>
            <h3 class="fw-bold text-danger mb-0 mt-1">${pendingCount}</h3>
            <small class="text-muted">Requires action</small>
          </div>
        </div>
        <div class="col-sm-6 col-md-3">
          <div class="card border-0 shadow-sm bg-white p-3 h-100">
            <span class="text-muted small fw-bold">WORK IN PROGRESS</span>
            <h3 class="fw-bold text-warning mb-0 mt-1">${inProgressCount}</h3>
            <small class="text-muted">Assigned to technicians</small>
          </div>
        </div>
        <div class="col-sm-6 col-md-3">
          <div class="card border-0 shadow-sm bg-white p-3 h-100">
            <span class="text-muted small fw-bold">RESOLVED & VERIFIED</span>
            <h3 class="fw-bold text-success mb-0 mt-1">${resolvedCount}</h3>
            <small class="text-muted">Successfully cleared</small>
          </div>
        </div>
      </div>

      <!-- Filters Bar -->
      <div class="card border-0 shadow-sm bg-white mb-4">
        <div class="card-body p-3">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div class="d-flex flex-wrap gap-1">
              <button type="button" class="btn btn-sm ${
                filterStatus === 'ALL' ? 'btn-primary' : 'btn-outline-secondary'
              } admin-comp-filter-btn" data-status="ALL">
                All (${allCount})
              </button>
              <button type="button" class="btn btn-sm ${
                filterStatus === 'SUBMITTED' ? 'btn-danger' : 'btn-outline-danger'
              } admin-comp-filter-btn" data-status="SUBMITTED">
                Submitted (${dataService.getComplaints().filter((c) => c.status === 'SUBMITTED').length})
              </button>
              <button type="button" class="btn btn-sm ${
                filterStatus === 'IN PROGRESS' ? 'btn-warning text-dark' : 'btn-outline-warning text-dark'
              } admin-comp-filter-btn" data-status="IN PROGRESS">
                In Progress
              </button>
              <button type="button" class="btn btn-sm ${
                filterStatus === 'RESOLVED' ? 'btn-success' : 'btn-outline-success'
              } admin-comp-filter-btn" data-status="RESOLVED">
                Resolved
              </button>
            </div>

            <div class="d-flex align-items-center gap-2">
              <span class="small fw-bold text-muted">Category:</span>
              <select class="form-select form-select-sm" id="adminComplaintCatSelect" style="width: 170px;">
                <option value="ALL">All Categories</option>
                <option value="Electrical">Electrical</option>
                <option value="Plumbing">Plumbing</option>
                <option value="Cleaning">Cleaning</option>
                <option value="Furniture">Furniture</option>
                <option value="Internet">Internet</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Master Complaints Table -->
      <div class="card border-0 shadow-sm bg-white">
        <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
          <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-list-task text-secondary me-2"></i>Active Work Orders (${complaints.length})</h6>
          <span class="badge bg-light text-muted border">Live Queue</span>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th class="ps-3">Ticket ID</th>
                  <th>Room & Student</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Issue Details</th>
                  <th>Logged Date</th>
                  <th>Technician</th>
                  <th>Status</th>
                  <th class="text-end pe-3">Action</th>
                </tr>
              </thead>
              <tbody>
                ${
                  complaints.length === 0
                    ? '<tr><td colspan="9" class="text-center py-4 text-muted">No maintenance complaints in this category.</td></tr>'
                    : complaints
                        .map((c) => {
                          return `
                    <tr>
                      <td class="ps-3 font-monospace fw-bold text-primary">${c.complaintId}</td>
                      <td>
                        <div class="fw-bold text-dark">Room ${c.roomNumber}</div>
                        <small class="text-muted">${escapeHtml(c.studentName)} (${c.studentId})</small>
                      </td>
                      <td><span class="badge bg-light text-dark border">${c.category}</span></td>
                      <td>${getPriorityBadge(c.priority)}</td>
                      <td>
                        <div class="small text-dark text-truncate" style="max-width: 250px;">${escapeHtml(c.description)}</div>
                        ${
                          c.resolutionRemarks
                            ? `<small class="text-success d-block text-truncate" style="max-width: 250px;"><i class="bi bi-chat-left-quote me-1"></i>${escapeHtml(c.resolutionRemarks)}</small>`
                            : ''
                        }
                      </td>
                      <td><small class="text-muted">${formatDate(c.date)}</small></td>
                      <td>
                        <div class="small fw-semibold text-dark">${c.assignedTo || '<span class="text-muted">Unassigned</span>'}</div>
                      </td>
                      <td>${getComplaintStatusBadge(c.status)}</td>
                      <td class="text-end pe-3">
                        <button type="button" class="btn btn-sm btn-primary admin-update-complaint-btn" data-complaint-id="${c.complaintId}">
                          <i class="bi bi-pencil-square me-1"></i>Manage
                        </button>
                      </td>
                    </tr>
                  `;
                        })
                        .join('')
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Modal to update complaint status and assign technician
export function showUpdateComplaintModal(complaintId: string): void {
  const complaint = dataService.getComplaints().find((c) => c.complaintId === complaintId);
  if (!complaint) return;

  const modalBody = `
    <form id="updateComplaintForm" novalidate>
      <div class="p-3 bg-light rounded border mb-3">
        <div class="d-flex justify-content-between">
          <span class="font-monospace fw-bold text-primary">${complaint.complaintId}</span>
          <span class="badge bg-light text-dark border">${complaint.category} (${complaint.priority} Priority)</span>
        </div>
        <h6 class="fw-bold text-dark mt-2 mb-1">Room ${complaint.roomNumber} • Logged by ${escapeHtml(complaint.studentName)}</h6>
        <p class="small text-secondary mb-0">${escapeHtml(complaint.description)}</p>
      </div>

      <div class="mb-3">
        <label for="complaintNewStatus" class="form-label small fw-bold text-dark mb-1">Update Status *</label>
        <select class="form-select form-select-sm" id="complaintNewStatus" required>
          <option value="SUBMITTED" ${complaint.status === 'SUBMITTED' ? 'selected' : ''}>SUBMITTED</option>
          <option value="UNDER REVIEW" ${complaint.status === 'UNDER REVIEW' ? 'selected' : ''}>UNDER REVIEW</option>
          <option value="ASSIGNED" ${complaint.status === 'ASSIGNED' ? 'selected' : ''}>ASSIGNED</option>
          <option value="IN PROGRESS" ${complaint.status === 'IN PROGRESS' ? 'selected' : ''}>IN PROGRESS</option>
          <option value="RESOLVED" ${complaint.status === 'RESOLVED' ? 'selected' : ''}>RESOLVED</option>
          <option value="CLOSED" ${complaint.status === 'CLOSED' ? 'selected' : ''}>CLOSED</option>
        </select>
      </div>

      <div class="mb-3">
        <label for="complaintAssignee" class="form-label small fw-bold text-dark mb-1">Assign Technician / Work Staff</label>
        <select class="form-select form-select-sm" id="complaintAssignee">
          <option value="">Choose technician...</option>
          <option value="Ramesh Kumar (Chief Electrician)" ${complaint.assignedTo?.includes('Electrician') ? 'selected' : ''}>Ramesh Kumar (Chief Electrician)</option>
          <option value="Suresh M. (Lead Plumber)" ${complaint.assignedTo?.includes('Plumber') ? 'selected' : ''}>Suresh M. (Lead Plumber)</option>
          <option value="Prakash Carpenter" ${complaint.assignedTo?.includes('Carpenter') ? 'selected' : ''}>Prakash Carpenter</option>
          <option value="Campus Network Support Team" ${complaint.assignedTo?.includes('Network') ? 'selected' : ''}>Campus Network Support Team</option>
          <option value="Housekeeping Supervisor" ${complaint.assignedTo?.includes('Housekeeping') ? 'selected' : ''}>Housekeeping Supervisor</option>
        </select>
      </div>

      <div class="mb-3">
        <label for="complaintResolutionRemarks" class="form-label small fw-bold text-dark mb-1">Resolution Remarks / Technician Notes</label>
        <textarea class="form-control form-control-sm" id="complaintResolutionRemarks" rows="3" placeholder="Parts replaced, inspection result, student confirmation remarks...">${escapeHtml(complaint.resolutionRemarks || '')}</textarea>
      </div>
    </form>
  `;

  const footer = `
    <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Cancel</button>
    <button type="button" class="btn btn-primary btn-sm fw-semibold save-complaint-update-btn" data-complaint-id="${complaint.complaintId}">
      <i class="bi bi-check2 me-1"></i>Save Work Order Changes
    </button>
  `;

  openAppModal({
    title: '<i class="bi bi-tools text-primary"></i> Update Work Order & Assign Technician',
    body: modalBody,
    footer,
    size: 'md',
  });
}
