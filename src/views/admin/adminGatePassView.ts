/**
 * Smart Hostel Management System - Gate Passes Master Log (Admin)
 */

import { dataService } from '../../services/dataService';
import { formatDate, escapeHtml, getGatePassStatusBadge } from '../../utils/helpers';
import { openAppModal } from '../../components/modal';
import { renderGatePassView } from '../student/gatePassView';

export function renderAdminGatePassView(): string {
  const passes = dataService.getGatePasses();

  return `
    <div class="container-fluid p-3 p-md-4" id="adminGatePassContainer">
      <!-- Breadcrumb & Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><a href="#dashboard" class="nav-link-route" data-route="dashboard">Warden Home</a></li>
              <li class="breadcrumb-item active" aria-current="page">Issued Gate Passes</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <i class="bi bi-qr-code-scan text-success"></i> Digital Gate Pass & Main Gate Checkpoint
          </h3>
          <p class="text-muted small mb-0">Live biometric and QR-authenticated resident movement tracking between hostel perimeter and city</p>
        </div>
        <a href="#admin-leave" class="btn btn-outline-primary btn-sm nav-link-route" data-route="admin-leave">
          <i class="bi bi-calendar-check me-1"></i>Leave Approvals
        </a>
      </div>

      <!-- Main Pass Log Table -->
      <div class="card border-0 shadow-sm bg-white">
        <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
          <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-shield-check text-success me-2"></i>Active & Historic Movement Passes (${passes.length})</h6>
          <span class="badge bg-light text-muted border">Security Terminal Sync</span>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th class="ps-3">Pass ID</th>
                  <th>Student Info</th>
                  <th>Room & Block</th>
                  <th>Destination & Reason</th>
                  <th>Valid Until</th>
                  <th>Security Status</th>
                  <th class="text-end pe-3">Gate Action</th>
                </tr>
              </thead>
              <tbody>
                ${
                  passes.length === 0
                    ? '<tr><td colspan="7" class="text-center py-4 text-muted">No gate passes currently generated.</td></tr>'
                    : passes
                        .map((p) => {
                          const student = dataService.getStudent(p.studentId);
                          return `
                    <tr>
                      <td class="ps-3 font-monospace fw-bold text-success">${p.passId}</td>
                      <td>
                        <div class="fw-bold text-dark">${escapeHtml(p.studentName)}</div>
                        <small class="text-muted font-monospace">${p.studentId}</small>
                      </td>
                      <td>
                        <span class="badge bg-light text-dark border">Room ${student ? student.roomNumber : '203'}</span>
                      </td>
                      <td>
                        <div class="small fw-semibold text-dark text-truncate" style="max-width: 220px;">${escapeHtml(p.destination)}</div>
                        <small class="text-secondary text-truncate d-block" style="max-width: 220px;">${escapeHtml(p.reason)}</small>
                      </td>
                      <td>
                        <div class="small text-dark font-monospace">${formatDate(p.validUntil)}</div>
                      </td>
                      <td>${getGatePassStatusBadge(p.status)}</td>
                      <td class="text-end pe-3">
                        <div class="btn-group btn-group-sm">
                          <button type="button" class="btn btn-outline-primary view-admin-pass-qr-btn" data-pass-id="${p.passId}" title="Preview QR">
                            <i class="bi bi-qr-code"></i> View Pass
                          </button>
                          ${
                            p.status === 'ISSUED'
                              ? `
                            <button type="button" class="btn btn-outline-warning text-dark mark-pass-used-btn" data-pass-id="${p.passId}" title="Scan Departure at Main Gate">
                              <i class="bi bi-box-arrow-right"></i> Check-Out
                            </button>
                          `
                              : p.status === 'USED'
                              ? `
                            <button type="button" class="btn btn-outline-success mark-pass-returned-btn" data-pass-id="${p.passId}" title="Scan Return Arrival">
                              <i class="bi bi-box-arrow-in-left"></i> Check-In
                            </button>
                          `
                              : '<span class="badge bg-light text-muted border ms-2">Completed</span>'
                          }
                        </div>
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
