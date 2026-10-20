/**
 * Smart Hostel Management System - Complaints View (Student)
 */

import { authService } from '../../services/authService';
import { dataService } from '../../services/dataService';
import { ComplaintCategory, ComplaintPriority, ComplaintStatus } from '../../types';
import { escapeHtml, formatDate, getComplaintStatusBadge, getPriorityBadge } from '../../utils/helpers';
import { openAppModal } from '../../components/modal';

export function renderStudentComplaintsView(filterStatus: string = 'ALL'): string {
  const session = authService.getCurrentSession();
  const student = dataService.getStudent(session.studentId || 'STU-1021');
  if (!student) {
    return '<div class="alert alert-danger m-4">Student profile not found.</div>';
  }

  let complaints = dataService.getComplaints(student.studentId);
  if (filterStatus !== 'ALL') {
    complaints = complaints.filter((c) => c.status === filterStatus);
  }

  const allCount = dataService.getComplaints(student.studentId).length;
  const pendingCount = dataService.getComplaints(student.studentId).filter((c) => c.status !== 'RESOLVED' && c.status !== 'CLOSED').length;
  const resolvedCount = dataService.getComplaints(student.studentId).filter((c) => c.status === 'RESOLVED' || c.status === 'CLOSED').length;

  return `
    <div class="container-fluid p-3 p-md-4" id="studentComplaintsContainer">
      <!-- Breadcrumb & Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><a href="#dashboard" class="nav-link-route" data-route="dashboard">Home</a></li>
              <li class="breadcrumb-item active" aria-current="page">Complaints</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <i class="bi bi-tools text-primary"></i> Complaints & Maintenance Portal
          </h3>
          <p class="text-muted small mb-0">Lodge maintenance tickets, track 5-stage progress timeline and technician notes</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm fw-semibold" id="toggleComplaintFormBtn">
          <i class="bi bi-plus-circle me-1"></i>Lodge New Complaint
        </button>
      </div>

      <!-- Quick Stats Cards -->
      <div class="row g-3 mb-4">
        <div class="col-sm-4">
          <div class="card border-0 shadow-sm bg-white p-3">
            <span class="text-muted small fw-bold">TOTAL LOGGED</span>
            <h4 class="fw-bold text-dark mb-0 mt-1">${allCount}</h4>
          </div>
        </div>
        <div class="col-sm-4">
          <div class="card border-0 shadow-sm bg-white p-3">
            <span class="text-muted small fw-bold">ACTIVE IN RESOLUTION</span>
            <h4 class="fw-bold text-warning mb-0 mt-1">${pendingCount}</h4>
          </div>
        </div>
        <div class="col-sm-4">
          <div class="card border-0 shadow-sm bg-white p-3">
            <span class="text-muted small fw-bold">RESOLVED & CLOSED</span>
            <h4 class="fw-bold text-success mb-0 mt-1">${resolvedCount}</h4>
          </div>
        </div>
      </div>

      <!-- New Complaint Collapsible Card -->
      <div class="card border-0 shadow-sm bg-white mb-4 ${allCount === 0 ? '' : 'd-none'}" id="newComplaintCard">
        <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
          <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-pencil-square text-primary me-2"></i>Lodge a Maintenance Complaint</h6>
          <button type="button" class="btn-close" id="closeComplaintFormBtn" aria-label="Close"></button>
        </div>
        <div class="card-body p-3 p-md-4">
          <form id="submitComplaintForm" novalidate>
            <div class="alert alert-danger d-none py-2 px-3 small" id="complaintFormAlert"></div>

            <div class="row g-3">
              <!-- Location Info -->
              <div class="col-md-4">
                <label class="form-label small fw-bold text-muted mb-1">Room Number *</label>
                <input type="text" class="form-control form-control-sm bg-light" id="complaintRoomNum" value="${student.roomNumber}" readonly>
              </div>
              <div class="col-md-4">
                <label for="complaintCategory" class="form-label small fw-bold text-dark mb-1">Issue Category *</label>
                <select class="form-select form-select-sm" id="complaintCategory" required>
                  <option value="">Choose category...</option>
                  <option value="Electrical">Electrical (Lights, Fan, Switchboard, Sockets)</option>
                  <option value="Plumbing">Plumbing (Taps, Leakage, Flush, Geyser)</option>
                  <option value="Cleaning">Cleaning & Hygiene (Washroom, Waste, Floor)</option>
                  <option value="Furniture">Furniture & Carpentry (Cot, Wardrobe, Table, Door)</option>
                  <option value="Internet">Internet & Wi-Fi (No signal, Speed, Router)</option>
                  <option value="Mess">Mess & Food Service (Quality, Utensils)</option>
                  <option value="Other">Other Maintenance</option>
                </select>
              </div>
              <div class="col-md-4">
                <label for="complaintPriority" class="form-label small fw-bold text-dark mb-1">Priority Level *</label>
                <select class="form-select form-select-sm" id="complaintPriority" required>
                  <option value="Low">Low (General cosmetic / non-urgent)</option>
                  <option value="Medium" selected>Medium (Standard 24-48 hr service)</option>
                  <option value="High">High (Impacting basic routine)</option>
                  <option value="Urgent">Urgent (Safety risk, major water leak, power failure)</option>
                </select>
              </div>

              <!-- Description -->
              <div class="col-12">
                <label for="complaintDescription" class="form-label small fw-bold text-dark mb-1">Issue Description *</label>
                <textarea class="form-control form-control-sm" id="complaintDescription" rows="3" placeholder="Please describe the exact defect, symptom, and convenient inspection time..." required></textarea>
                <div class="form-text" style="font-size: 0.72rem;">Include specific details (e.g. 'Ceiling fan regulator sparking when set to speed 3').</div>
              </div>

              <div class="col-12 text-end">
                <button type="submit" class="btn btn-primary btn-sm px-4 fw-semibold" id="saveComplaintBtn">
                  <i class="bi bi-send-fill me-1"></i>Submit Complaint
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <!-- Filter Buttons Bar -->
      <div class="card border-0 shadow-sm bg-white mb-3">
        <div class="card-body p-2 px-3">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
            <div class="btn-group btn-group-sm" role="group" aria-label="Complaint Filters">
              <button type="button" class="btn ${filterStatus === 'ALL' ? 'btn-primary' : 'btn-outline-secondary'} complaint-filter-btn" data-status="ALL">
                All (${allCount})
              </button>
              <button type="button" class="btn ${filterStatus === 'SUBMITTED' ? 'btn-primary' : 'btn-outline-secondary'} complaint-filter-btn" data-status="SUBMITTED">
                Submitted
              </button>
              <button type="button" class="btn ${filterStatus === 'IN PROGRESS' ? 'btn-primary' : 'btn-outline-secondary'} complaint-filter-btn" data-status="IN PROGRESS">
                In Progress
              </button>
              <button type="button" class="btn ${filterStatus === 'RESOLVED' ? 'btn-primary' : 'btn-outline-secondary'} complaint-filter-btn" data-status="RESOLVED">
                Resolved
              </button>
            </div>
            <small class="text-muted">Filtered results: <strong>${complaints.length}</strong></small>
          </div>
        </div>
      </div>

      <!-- Complaints List with Visual Status Timeline -->
      <div class="d-flex flex-column gap-3">
        ${
          complaints.length === 0
            ? `
          <div class="card border-0 shadow-sm bg-white p-5 text-center">
            <i class="bi bi-clipboard-check fs-1 text-success mb-2"></i>
            <h5 class="fw-bold text-dark">No Complaints in This Category</h5>
            <p class="text-muted small">Everything is in order! Click "Lodge New Complaint" if you require maintenance.</p>
          </div>
        `
            : complaints
                .map((c) => {
                  return `
            <div class="card border-0 shadow-sm bg-white overflow-hidden">
              <div class="card-header bg-white border-bottom py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div class="d-flex align-items-center gap-2">
                  <span class="font-monospace fw-bold text-primary">${c.complaintId}</span>
                  <span class="badge bg-light text-dark border">${c.category}</span>
                  ${getPriorityBadge(c.priority)}
                </div>
                <div class="d-flex align-items-center gap-2">
                  <small class="text-muted"><i class="bi bi-calendar3 me-1"></i>Logged: ${formatDate(c.date)}</small>
                  ${getComplaintStatusBadge(c.status)}
                </div>
              </div>

              <div class="card-body p-3 p-md-4">
                <div class="row g-4">
                  <!-- Description and Technician Remarks -->
                  <div class="col-lg-6">
                    <h6 class="fw-bold text-dark mb-1">Reported Issue:</h6>
                    <p class="text-secondary small mb-3">${escapeHtml(c.description)}</p>

                    <div class="p-3 bg-light rounded border small">
                      <div class="d-flex justify-content-between mb-1">
                        <span class="text-muted">Assigned Technician:</span>
                        <strong class="text-dark">${c.assignedTo || 'Pending assignment by Warden'}</strong>
                      </div>
                      ${
                        c.resolutionRemarks
                          ? `
                        <div class="mt-2 pt-2 border-top">
                          <span class="text-muted d-block">Resolution Remarks:</span>
                          <span class="text-success fw-semibold">${escapeHtml(c.resolutionRemarks)}</span>
                        </div>
                      `
                          : ''
                      }
                    </div>
                  </div>

                  <!-- Visual Progress 5-Stage Lifecycle Timeline -->
                  <div class="col-lg-6">
                    <h6 class="fw-bold text-dark mb-3">Resolution Progress Lifecycle:</h6>
                    ${renderTimelineStages(c.status)}
                  </div>
                </div>
              </div>
            </div>
          `;
                })
                .join('')
        }
      </div>
    </div>
  `;
}

// Visual 5-Stage Lifecycle helper
function renderTimelineStages(status: ComplaintStatus): string {
  const stages: { key: ComplaintStatus; label: string; icon: string }[] = [
    { key: 'SUBMITTED', label: 'Submitted', icon: 'bi-send' },
    { key: 'UNDER REVIEW', label: 'Under Review', icon: 'bi-search' },
    { key: 'ASSIGNED', label: 'Assigned', icon: 'bi-person-check' },
    { key: 'IN PROGRESS', label: 'In Progress', icon: 'bi-gear' },
    { key: 'RESOLVED', label: 'Resolved', icon: 'bi-check2-circle' },
  ];

  const statusOrder: Record<string, number> = {
    SUBMITTED: 1,
    'UNDER REVIEW': 2,
    ASSIGNED: 3,
    'IN PROGRESS': 4,
    RESOLVED: 5,
    CLOSED: 6,
  };

  const currentLevel = statusOrder[status] || 1;

  return `
    <div class="d-flex justify-content-between position-relative px-2">
      <!-- Background Connecting Line -->
      <div class="position-absolute top-50 start-0 translate-middle-y w-100 bg-light border" style="height: 4px; z-index: 1;"></div>

      ${stages
        .map((st, idx) => {
          const stepNumber = idx + 1;
          const isPassed = currentLevel >= stepNumber;
          const isCurrent = currentLevel === stepNumber;

          return `
          <div class="d-flex flex-column align-items-center position-relative" style="z-index: 2; width: 60px;">
            <div class="rounded-circle d-flex align-items-center justify-content-center shadow-xs ${
              isPassed ? (isCurrent ? 'bg-warning text-dark border border-2 border-dark' : 'bg-success text-white') : 'bg-white border text-muted'
            }" style="width: 32px; height: 32px; font-size: 0.85rem;">
              <i class="bi ${isPassed ? (isCurrent ? st.icon : 'bi-check') : st.icon}"></i>
            </div>
            <span class="mt-1 text-center small fw-semibold ${isPassed ? 'text-dark' : 'text-muted'}" style="font-size: 0.65rem; line-height: 1.1;">
              ${st.label}
            </span>
          </div>
        `;
        })
        .join('')}
    </div>
  `;
}

export function showAddComplaintModal(): void {
  const modalBody = `
    <form id="newComplaintForm" novalidate>
      <div class="row g-3 mb-3">
        <div class="col-md-6">
          <label class="form-label small fw-bold text-dark mb-1">Issue Category *</label>
          <select class="form-select form-select-sm" id="complaintCategory" required>
            <option value="Electrical">Electrical (Fan, Light, Socket, MCB)</option>
            <option value="Plumbing">Plumbing (Tap, Leakage, Flush, Geyser)</option>
            <option value="Cleaning">Housekeeping & Washroom Cleaning</option>
            <option value="Furniture">Carpentry & Furniture (Bed, Table, Cupboard)</option>
            <option value="Internet">Wi-Fi & LAN Network Port</option>
            <option value="Mess">Mess & Food Service</option>
            <option value="Other">Other Maintenance</option>
          </select>
        </div>
        <div class="col-md-6">
          <label class="form-label small fw-bold text-dark mb-1">Urgency Priority *</label>
          <select class="form-select form-select-sm" id="complaintPriority" required>
            <option value="Low">Low - Can be attended within 48h</option>
            <option value="Medium" selected>Medium - Normal standard repair</option>
            <option value="High">High - Impeding daily study/living</option>
            <option value="Urgent">Urgent - Electrical spark / water flood</option>
          </select>
        </div>
      </div>

      <div class="mb-3">
        <label class="form-label small fw-bold text-dark mb-1">Description of the Problem *</label>
        <textarea class="form-control form-control-sm" id="complaintDescription" rows="4" placeholder="Explain what is damaged, specific switch/fixture number, or repair needed..." required></textarea>
        <small class="text-muted">Minimum 5 characters. Warden and maintenance supervisor will be notified immediately.</small>
      </div>
    </form>
  `;

  const footer = `
    <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Cancel</button>
    <button type="submit" form="newComplaintForm" class="btn btn-primary btn-sm fw-semibold">
      <i class="bi bi-send me-1"></i>Register Ticket
    </button>
  `;

  openAppModal({
    title: '<i class="bi bi-tools text-primary"></i> File Maintenance Complaint',
    body: modalBody,
    footer,
    size: 'lg',
  });
}

export const renderComplaintsView = renderStudentComplaintsView;
