/**
 * Smart Hostel Management System - Admin Visitors Management
 */

import { dataService } from '../../services/dataService';
import { escapeHtml } from '../../utils/helpers';
import { openAppModal } from '../../components/modal';

export function renderAdminVisitorsView(): string {
  const visitors = dataService.getVisitors();
  const students = dataService.getStudents();

  return `
    <div class="container-fluid p-3 p-md-4" id="adminVisitorsContainer">
      <!-- Breadcrumb & Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><a href="#dashboard" class="nav-link-route" data-route="dashboard">Warden Home</a></li>
              <li class="breadcrumb-item active" aria-current="page">Visitor Registry</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <i class="bi bi-person-lines-fill text-primary"></i> Campus Visitor & Guest Entry Register
          </h3>
          <p class="text-muted small mb-0">Main gate security checkpoint logs, identity verification and guest check-out</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm fw-semibold" id="openLogVisitorModalBtn">
          <i class="bi bi-person-plus me-1"></i>Check-in New Visitor
        </button>
      </div>

      <!-- Visitors Table -->
      <div class="card border-0 shadow-sm bg-white">
        <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
          <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-journal-text text-secondary me-2"></i>Visitor Access Log (${visitors.length})</h6>
          <span class="badge bg-light text-muted border">Security Log</span>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th class="ps-3">Log ID</th>
                  <th>Visitor Name</th>
                  <th>Visiting Student</th>
                  <th>Relationship</th>
                  <th>Phone</th>
                  <th>Purpose</th>
                  <th>Check-In Time</th>
                  <th>Check-Out Time</th>
                  <th class="text-end pe-3">Gate Action</th>
                </tr>
              </thead>
              <tbody>
                ${
                  visitors.length === 0
                    ? '<tr><td colspan="9" class="text-center py-4 text-muted">No visitors logged today.</td></tr>'
                    : visitors
                        .map((v) => {
                          const student = students.find((s) => s.studentId === v.studentId);
                          const isActive = !v.outTime;
                          return `
                    <tr>
                      <td class="ps-3 font-monospace fw-bold text-primary">${v.id}</td>
                      <td>
                        <div class="fw-bold text-dark">${escapeHtml(v.visitorName)}</div>
                      </td>
                      <td>
                        <div class="small fw-semibold text-dark">${student ? escapeHtml(student.name) : v.studentId}</div>
                        <small class="text-muted">Room ${student ? student.roomNumber : '—'}</small>
                      </td>
                      <td><span class="badge bg-light text-dark border">${v.relationship}</span></td>
                      <td><span class="font-monospace small text-dark">${v.contactNumber}</span></td>
                      <td><small class="text-secondary">${escapeHtml(v.purpose)}</small></td>
                      <td><small class="text-dark">${v.inTime}</small></td>
                      <td>
                        ${
                          v.outTime
                            ? `<small class="text-muted">${v.outTime}</small>`
                            : '<span class="badge bg-warning text-dark">Inside Campus Lounge</span>'
                        }
                      </td>
                      <td class="text-end pe-3">
                        ${
                          isActive
                            ? `
                          <button type="button" class="btn btn-sm btn-outline-danger admin-checkout-visitor-btn" data-visitor-id="${v.id}">
                            <i class="bi bi-box-arrow-right me-1"></i>Check-Out
                          </button>
                        `
                            : '<span class="badge bg-secondary">Departed</span>'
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

// Modal to log new visitor
export function showLogVisitorModal(): void {
  const students = dataService.getStudents();

  const modalBody = `
    <form id="logVisitorForm" novalidate>
      <div class="alert alert-danger d-none py-2 px-3 small" id="logVisitorAlert"></div>

      <div class="mb-3">
        <label class="form-label small fw-bold text-dark mb-1">Host Student Being Visited *</label>
        <select class="form-select form-select-sm" id="visitorStudentId" required>
          ${students
            .map(
              (s) => `
            <option value="${s.studentId}">
              ${s.name} (${s.studentId} • Room ${s.roomNumber || 'None'})
            </option>
          `
            )
            .join('')}
        </select>
      </div>

      <div class="row g-3 mb-3">
        <div class="col-md-6">
          <label class="form-label small fw-bold text-dark mb-1">Visitor Full Name *</label>
          <input type="text" class="form-control form-control-sm" id="visitorName" placeholder="e.g. Satish Sharma" required>
        </div>
        <div class="col-md-6">
          <label class="form-label small fw-bold text-dark mb-1">Relationship to Student *</label>
          <select class="form-select form-select-sm" id="visitorRelationship" required>
            <option value="Father">Father</option>
            <option value="Mother">Mother</option>
            <option value="Brother / Sister">Brother / Sister</option>
            <option value="Guardian">Local Guardian</option>
            <option value="Other">Other Relative</option>
          </select>
        </div>
      </div>

      <div class="row g-3 mb-3">
        <div class="col-md-6">
          <label class="form-label small fw-bold text-dark mb-1">Visitor Phone Number *</label>
          <input type="tel" class="form-control form-control-sm" id="visitorContact" placeholder="+91 98765 00000" required>
        </div>
        <div class="col-md-6">
          <label class="form-label small fw-bold text-dark mb-1">Visit Purpose *</label>
          <input type="text" class="form-control form-control-sm" id="visitorPurpose" placeholder="e.g. Delivering luggage, Family visit" required>
        </div>
      </div>
    </form>
  `;

  const footer = `
    <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Cancel</button>
    <button type="button" class="btn btn-primary btn-sm fw-semibold" id="confirmLogVisitorBtn">
      <i class="bi bi-shield-check me-1"></i>Issue Visitor Gate Pass
    </button>
  `;

  openAppModal({
    title: '<i class="bi bi-person-badge text-primary"></i> Main Gate Visitor Entry Log',
    body: modalBody,
    footer,
    size: 'md',
  });
}
