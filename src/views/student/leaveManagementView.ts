/**
 * Smart Hostel Management System - Leave Management View (Student)
 */

import { authService } from '../../services/authService';
import { dataService } from '../../services/dataService';
import { formatDate, escapeHtml, getLeaveStatusBadge } from '../../utils/helpers';
import { openAppModal } from '../../components/modal';

export function renderLeaveManagementView(): string {
  const session = authService.getCurrentSession();
  const student = dataService.getStudent(session.studentId || 'STU-1021');
  if (!student) {
    return '<div class="alert alert-danger m-4">Student record not found.</div>';
  }

  const leaves = dataService.getLeaveRequests(student.studentId);
  const todayStr = new Date().toISOString().split('T')[0];

  return `
    <div class="container-fluid p-3 p-md-4">
      <!-- Breadcrumb & Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><a href="#dashboard" class="nav-link-route" data-route="dashboard">Home</a></li>
              <li class="breadcrumb-item active" aria-current="page">Leave Management</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <i class="bi bi-calendar-check-fill text-primary"></i> Leave Application & Digital Outpass
          </h3>
          <p class="text-muted small mb-0">Apply for official hostel outpass and generate verified digital gate passes</p>
        </div>
        <a href="#gate-pass" class="btn btn-outline-success btn-sm nav-link-route" data-route="gate-pass">
          <i class="bi bi-qr-code me-1"></i>View Digital Gate Pass
        </a>
      </div>

      <!-- Application Form & Guidelines Row -->
      <div class="row g-4 mb-4">
        <!-- Leave Application Form -->
        <div class="col-lg-7">
          <div class="card border-0 shadow-sm bg-white h-100">
            <div class="card-header bg-white border-bottom py-3">
              <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-pencil-square text-primary me-2"></i>New Leave Application Form</h6>
            </div>
            <div class="card-body p-3 p-md-4">
              <form id="applyLeaveForm" novalidate>
                <!-- Validation Alert Box -->
                <div class="alert alert-danger d-none py-2 px-3 small" id="leaveFormAlert"></div>

                <div class="row g-3">
                  <!-- Student Info Readonly -->
                  <div class="col-md-6">
                    <label class="form-label small fw-bold text-muted mb-1">Applicant Name</label>
                    <input type="text" class="form-control form-control-sm bg-light" value="${escapeHtml(student.name)}" readonly>
                  </div>
                  <div class="col-md-6">
                    <label class="form-label small fw-bold text-muted mb-1">Student ID & Room</label>
                    <input type="text" class="form-control form-control-sm bg-light" value="${student.studentId} (Room ${student.roomNumber})" readonly>
                  </div>

                  <!-- Date Range -->
                  <div class="col-md-6">
                    <label for="leaveStartDate" class="form-label small fw-bold text-dark mb-1">Departure Date *</label>
                    <input type="date" class="form-control form-control-sm" id="leaveStartDate" min="${todayStr}" required>
                  </div>
                  <div class="col-md-6">
                    <label for="leaveEndDate" class="form-label small fw-bold text-dark mb-1">Return Date *</label>
                    <input type="date" class="form-control form-control-sm" id="leaveEndDate" min="${todayStr}" required>
                  </div>

                  <!-- Destination -->
                  <div class="col-12">
                    <label for="leaveDestination" class="form-label small fw-bold text-dark mb-1">Destination Address / City *</label>
                    <input type="text" class="form-control form-control-sm" id="leaveDestination" placeholder="e.g. Home Address, Jaipur, Rajasthan" required>
                  </div>

                  <!-- Emergency Contact -->
                  <div class="col-12">
                    <label for="leaveEmergencyContact" class="form-label small fw-bold text-dark mb-1">Emergency Parent / Guardian Contact *</label>
                    <input type="tel" class="form-control form-control-sm" id="leaveEmergencyContact" value="${student.parentContact}" placeholder="e.g. +91 94140 54321" required>
                    <div class="form-text" style="font-size: 0.72rem;">Warden office will send automated SMS verification to this contact.</div>
                  </div>

                  <!-- Reason -->
                  <div class="col-12">
                    <label for="leaveReason" class="form-label small fw-bold text-dark mb-1">Reason for Leave *</label>
                    <textarea class="form-control form-control-sm" id="leaveReason" rows="3" placeholder="Provide detailed genuine reason (e.g. Family wedding, medical appointment, festival break)" required></textarea>
                  </div>

                  <div class="col-12 text-end">
                    <button type="submit" class="btn btn-primary btn-sm px-4 fw-semibold" id="submitLeaveBtn">
                      <i class="bi bi-send-fill me-1"></i>Submit Leave Application
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>

        <!-- Hostel Leave Rules -->
        <div class="col-lg-5">
          <div class="card border-0 shadow-sm bg-white h-100">
            <div class="card-header bg-white border-bottom py-3">
              <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-shield-check text-success me-2"></i>Campus Leave Policies</h6>
            </div>
            <div class="card-body p-3">
              <div class="d-flex flex-column gap-3">
                <div class="p-3 bg-light rounded border-start border-3 border-primary">
                  <div class="fw-bold text-dark small mb-1">48-Hour Advance Rule</div>
                  <p class="text-muted small mb-0">Leave requests for overnight travel must be submitted at least 48 hours prior to departure for verification.</p>
                </div>

                <div class="p-3 bg-light rounded border-start border-3 border-warning">
                  <div class="fw-bold text-dark small mb-1">Parental Consent Protocol</div>
                  <p class="text-muted small mb-0">Warden calls or sends an automated OTP to parent's registered phone before approval.</p>
                </div>

                <div class="p-3 bg-light rounded border-start border-3 border-success">
                  <div class="fw-bold text-dark small mb-1">Digital Gate Pass QR</div>
                  <p class="text-muted small mb-0">Upon approval, a secure cryptographic QR pass is automatically issued for security turnstile checkout.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Leave History Table -->
      <div class="card border-0 shadow-sm bg-white">
        <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
          <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-clock-history text-secondary me-2"></i>My Leave History & Status</h6>
          <span class="badge bg-light text-muted border">${leaves.length} Total Records</span>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th class="ps-3">Leave ID</th>
                  <th>Dates (From - To)</th>
                  <th>Destination</th>
                  <th>Reason</th>
                  <th>Applied On</th>
                  <th>Status</th>
                  <th class="text-end pe-3">Gate Pass</th>
                </tr>
              </thead>
              <tbody>
                ${
                  leaves.length === 0
                    ? '<tr><td colspan="7" class="text-center py-4 text-muted">No leave requests found.</td></tr>'
                    : leaves
                        .map(
                          (l) => `
                    <tr>
                      <td class="ps-3 font-monospace fw-bold text-primary">${l.leaveId}</td>
                      <td>
                        <div class="fw-semibold text-dark">${formatDate(l.startDate)}</div>
                        <small class="text-muted">to ${formatDate(l.endDate)}</small>
                      </td>
                      <td class="small text-dark">${escapeHtml(l.destination)}</td>
                      <td class="small text-muted text-truncate" style="max-width: 220px;">${escapeHtml(l.reason)}</td>
                      <td class="small text-muted">${formatDate(l.appliedDate)}</td>
                      <td>${getLeaveStatusBadge(l.status)}</td>
                      <td class="text-end pe-3">
                        ${
                          l.status === 'APPROVED'
                            ? `
                          <a href="#gate-pass" class="btn btn-sm btn-outline-success nav-link-route" data-route="gate-pass">
                            <i class="bi bi-qr-code me-1"></i>View Pass
                          </a>
                        `
                            : `<span class="text-muted small">${l.status === 'PENDING' ? 'Under Review' : 'N/A'}</span>`
                        }
                      </td>
                    </tr>
                  `
                        )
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

export function showLeaveRequestModal(): void {
  const session = authService.getCurrentSession();
  const student = dataService.getStudent(session.studentId || 'STU-1021');
  const todayStr = new Date().toISOString().split('T')[0];

  const modalBody = `
    <form id="leaveRequestForm" novalidate>
      <div class="row g-3 mb-3">
        <div class="col-md-6">
          <label class="form-label small fw-bold text-dark mb-1">Departure Date *</label>
          <input type="date" class="form-control form-control-sm" id="leaveStartDate" min="${todayStr}" value="${todayStr}" required>
        </div>
        <div class="col-md-6">
          <label class="form-label small fw-bold text-dark mb-1">Expected Return Date *</label>
          <input type="date" class="form-control form-control-sm" id="leaveEndDate" min="${todayStr}" required>
        </div>
      </div>

      <div class="row g-3 mb-3">
        <div class="col-md-6">
          <label class="form-label small fw-bold text-dark mb-1">Destination Address / City *</label>
          <input type="text" class="form-control form-control-sm" id="leaveDestination" placeholder="e.g. Home Town, Jaipur" required>
        </div>
        <div class="col-md-6">
          <label class="form-label small fw-bold text-dark mb-1">Emergency Parent / Guardian Phone *</label>
          <input type="tel" class="form-control form-control-sm" id="leaveEmergencyContact" value="${student?.parentContact || '+91 94140 12345'}" required>
        </div>
      </div>

      <div class="mb-3">
        <label class="form-label small fw-bold text-dark mb-1">Reason for Leave *</label>
        <textarea class="form-control form-control-sm" id="leaveReason" rows="3" placeholder="Provide detailed explanation for Warden approval..." required></textarea>
      </div>
    </form>
  `;

  const footer = `
    <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Cancel</button>
    <button type="submit" form="leaveRequestForm" class="btn btn-primary btn-sm fw-semibold">
      <i class="bi bi-send me-1"></i>Submit Leave Request
    </button>
  `;

  openAppModal({
    title: '<i class="bi bi-calendar2-plus text-primary"></i> Apply for Hostel Leave Outpass',
    body: modalBody,
    footer,
    size: 'lg',
  });
}
