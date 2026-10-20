/**
 * Smart Hostel Management System - Leave Approvals (Admin)
 */

import { dataService } from '../../services/dataService';
import { formatDate, escapeHtml, getLeaveStatusBadge } from '../../utils/helpers';

export function renderAdminLeaveView(filterStatus: string = 'ALL'): string {
  let leaves = dataService.getLeaveRequests();

  if (filterStatus !== 'ALL') {
    leaves = leaves.filter((l) => l.status === filterStatus);
  }

  const allCount = dataService.getLeaveRequests().length;
  const pendingCount = dataService.getLeaveRequests().filter((l) => l.status === 'PENDING').length;
  const approvedCount = dataService.getLeaveRequests().filter((l) => l.status === 'APPROVED').length;
  const rejectedCount = dataService.getLeaveRequests().filter((l) => l.status === 'REJECTED').length;

  return `
    <div class="container-fluid p-3 p-md-4" id="adminLeaveContainer">
      <!-- Breadcrumb & Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><a href="#dashboard" class="nav-link-route" data-route="dashboard">Warden Home</a></li>
              <li class="breadcrumb-item active" aria-current="page">Leave Approvals</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <i class="bi bi-calendar2-check-fill text-primary"></i> Student Leave Requests & Outpass Approvals
          </h3>
          <p class="text-muted small mb-0">Review parental consent verifications and approve outpass to auto-generate scannable QR gate passes</p>
        </div>
        <a href="#admin-gate-passes" class="btn btn-outline-success btn-sm nav-link-route" data-route="admin-gate-passes">
          <i class="bi bi-qr-code me-1"></i>View Issued Gate Passes
        </a>
      </div>

      <!-- Stats Bar -->
      <div class="row g-3 mb-4">
        <div class="col-sm-6 col-xl-3">
          <div class="card border-0 shadow-sm bg-white p-3 h-100">
            <span class="text-muted small fw-bold">TOTAL SUBMISSIONS</span>
            <h3 class="fw-bold text-dark mb-0 mt-1">${allCount}</h3>
            <small class="text-muted">Outpass applications</small>
          </div>
        </div>
        <div class="col-sm-6 col-xl-3">
          <div class="card border-0 shadow-sm bg-white p-3 h-100">
            <span class="text-muted small fw-bold">AWAITING WARDEN REVIEW</span>
            <h3 class="fw-bold text-danger mb-0 mt-1">${pendingCount}</h3>
            <small class="text-muted">Requires verification</small>
          </div>
        </div>
        <div class="col-sm-6 col-xl-3">
          <div class="card border-0 shadow-sm bg-white p-3 h-100">
            <span class="text-muted small fw-bold">APPROVED & ISSUED</span>
            <h3 class="fw-bold text-success mb-0 mt-1">${approvedCount}</h3>
            <small class="text-muted">Active / Completed</small>
          </div>
        </div>
        <div class="col-sm-6 col-xl-3">
          <div class="card border-0 shadow-sm bg-white p-3 h-100">
            <span class="text-muted small fw-bold">REJECTED / CANCELLED</span>
            <h3 class="fw-bold text-secondary mb-0 mt-1">${rejectedCount}</h3>
            <small class="text-muted">Declined requests</small>
          </div>
        </div>
      </div>

      <!-- Filter Buttons Bar -->
      <div class="card border-0 shadow-sm bg-white mb-4">
        <div class="card-body p-2 px-3">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
            <div class="btn-group btn-group-sm" role="group" aria-label="Leave Filters">
              <button type="button" class="btn ${
                filterStatus === 'ALL' ? 'btn-primary' : 'btn-outline-secondary'
              } admin-leave-filter-btn" data-status="ALL">
                All (${allCount})
              </button>
              <button type="button" class="btn ${
                filterStatus === 'PENDING' ? 'btn-danger' : 'btn-outline-danger'
              } admin-leave-filter-btn" data-status="PENDING">
                Pending Approval (${pendingCount})
              </button>
              <button type="button" class="btn ${
                filterStatus === 'APPROVED' ? 'btn-success' : 'btn-outline-success'
              } admin-leave-filter-btn" data-status="APPROVED">
                Approved (${approvedCount})
              </button>
              <button type="button" class="btn ${
                filterStatus === 'REJECTED' ? 'btn-secondary' : 'btn-outline-secondary'
              } admin-leave-filter-btn" data-status="REJECTED">
                Rejected (${rejectedCount})
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Master Leave Table -->
      <div class="card border-0 shadow-sm bg-white">
        <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
          <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-card-checklist text-secondary me-2"></i>Outpass Applications List</h6>
          <span class="badge bg-light text-muted border">Automatic QR Sync</span>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th class="ps-3">Application ID</th>
                  <th>Student Info</th>
                  <th>Dates (From - To)</th>
                  <th>Destination & Reason</th>
                  <th>Parent / Emergency Contact</th>
                  <th>Applied On</th>
                  <th>Status</th>
                  <th class="text-end pe-3">Action</th>
                </tr>
              </thead>
              <tbody>
                ${
                  leaves.length === 0
                    ? '<tr><td colspan="8" class="text-center py-4 text-muted">No leave applications matching this filter.</td></tr>'
                    : leaves
                        .map((l) => {
                          const isPending = l.status === 'PENDING';
                          return `
                    <tr>
                      <td class="ps-3 font-monospace fw-bold text-primary">${l.leaveId}</td>
                      <td>
                        <div class="fw-bold text-dark">${escapeHtml(l.studentName)}</div>
                        <small class="text-muted font-monospace">${l.studentId}</small>
                      </td>
                      <td>
                        <div class="small fw-semibold text-dark">${formatDate(l.startDate)}</div>
                        <small class="text-muted">to ${formatDate(l.endDate)}</small>
                      </td>
                      <td>
                        <div class="small fw-bold text-dark text-truncate" style="max-width: 200px;">${escapeHtml(l.destination)}</div>
                        <small class="text-secondary text-truncate d-block" style="max-width: 200px;">${escapeHtml(l.reason)}</small>
                      </td>
                      <td>
                        <span class="font-monospace small text-dark">${l.emergencyContact}</span>
                      </td>
                      <td><small class="text-muted">${formatDate(l.appliedDate)}</small></td>
                      <td>${getLeaveStatusBadge(l.status)}</td>
                      <td class="text-end pe-3">
                        ${
                          isPending
                            ? `
                          <div class="btn-group btn-group-sm">
                            <button type="button" class="btn btn-success admin-approve-leave-btn" data-leave-id="${l.leaveId}" title="Approve & Generate Gate Pass">
                              <i class="bi bi-check-lg"></i> Approve
                            </button>
                            <button type="button" class="btn btn-outline-danger admin-reject-leave-btn" data-leave-id="${l.leaveId}" title="Reject Request">
                              <i class="bi bi-x-lg"></i> Reject
                            </button>
                          </div>
                        `
                            : l.status === 'APPROVED'
                            ? `
                          <a href="#admin-gate-passes" class="btn btn-sm btn-outline-success nav-link-route" data-route="admin-gate-passes">
                            <i class="bi bi-qr-code me-1"></i>Pass Ready
                          </a>
                        `
                            : '<span class="text-muted small">Closed</span>'
                        }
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
