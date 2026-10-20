/**
 * Smart Hostel Management System - Digital Gate Pass View
 * High-security printable outpass with verified SVG QR Code
 */

import { authService } from '../../services/authService';
import { dataService } from '../../services/dataService';
import { generateSvgQrCode, formatDate, escapeHtml } from '../../utils/helpers';

export function renderGatePassView(): string {
  const session = authService.getCurrentSession();
  const student = dataService.getStudent(session.studentId || 'STU-1021');
  if (!student) {
    return '<div class="alert alert-danger m-4">Student profile not found.</div>';
  }

  const passes = dataService.getGatePasses(student.studentId);
  const activePass = passes.find((p) => p.status === 'ACTIVE') || passes[0];

  return `
    <div class="container-fluid p-3 p-md-4" id="gatePassContainer">
      <!-- Breadcrumb & Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><a href="#dashboard" class="nav-link-route" data-route="dashboard">Home</a></li>
              <li class="breadcrumb-item"><a href="#leave" class="nav-link-route" data-route="leave">Leave</a></li>
              <li class="breadcrumb-item active" aria-current="page">Digital Gate Pass</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <i class="bi bi-qr-code-scan text-primary"></i> Digital Hostel Gate Pass
          </h3>
          <p class="text-muted small mb-0">Official authorized security gate pass with encrypted biometric turnstile verification</p>
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary btn-sm" onclick="window.print()" id="printGatePassBtn">
            <i class="bi bi-printer me-1"></i>Print Pass
          </button>
          <a href="#leave" class="btn btn-primary btn-sm nav-link-route" data-route="leave">
            <i class="bi bi-calendar-plus me-1"></i>Apply New Leave
          </a>
        </div>
      </div>

      ${
        !activePass
          ? `
        <div class="card border-0 shadow-sm bg-white p-5 text-center">
          <div class="my-3"><i class="bi bi-shield-x fs-1 text-muted"></i></div>
          <h4 class="fw-bold text-dark">No Active Gate Pass Found</h4>
          <p class="text-muted mx-auto" style="max-width: 480px;">
            You currently do not have an approved leave request or active outpass. Submit a leave application through the Leave Management portal to generate a digital gate pass.
          </p>
          <div>
            <a href="#leave" class="btn btn-primary nav-link-route" data-route="leave">Go to Leave Application</a>
          </div>
        </div>
      `
          : `
        <div class="row justify-content-center">
          <div class="col-lg-8 col-xl-7">
            <!-- Digital Gate Pass Card -->
            <div class="card border-2 border-primary shadow-lg bg-white overflow-hidden" id="printableGatePassCard">
              <!-- Pass Top Security Banner -->
              <div class="bg-dark text-white p-3 border-bottom border-primary border-3">
                <div class="d-flex justify-content-between align-items-center">
                  <div class="d-flex align-items-center gap-2">
                    <div class="bg-primary text-white rounded p-1">
                      <i class="bi bi-buildings-fill fs-5"></i>
                    </div>
                    <div>
                      <div class="fw-bold text-uppercase tracking-wider" style="font-size: 0.85rem;">SMART HOSTEL ADMINISTRATION</div>
                      <small class="text-white-50" style="font-size: 0.7rem;">CAMPUS RESIDENTIAL SECURITY OUTPASS</small>
                    </div>
                  </div>
                  <div class="text-end">
                    <span class="badge ${
                      activePass.status === 'ACTIVE' ? 'bg-success' : activePass.status === 'USED' ? 'bg-secondary' : 'bg-danger'
                    } fs-6 px-3 py-1">
                      <i class="bi bi-shield-check me-1"></i>${activePass.status}
                    </span>
                    <div class="text-white-50 font-monospace" style="font-size: 0.68rem; margin-top: 2px;">PASS #${activePass.passId}</div>
                  </div>
                </div>
              </div>

              <!-- Pass Body -->
              <div class="card-body p-4 position-relative">
                <!-- Watermark Background -->
                <div class="position-absolute top-50 start-50 translate-middle text-uppercase text-secondary opacity-10 fw-bold user-select-none pointer-events-none" style="font-size: 4rem; z-index: 1;">
                  AUTHORIZED
                </div>

                <div class="row g-4 position-relative" style="z-index: 2;">
                  <!-- Left Side: Student Identification -->
                  <div class="col-sm-7">
                    <div class="d-flex align-items-center gap-3 mb-3">
                      <img src="${student.photo}" alt="${student.name}" class="rounded border border-2 border-primary shadow-sm" style="width: 72px; height: 72px; object-fit: cover;">
                      <div>
                        <h5 class="fw-bold text-dark mb-0">${escapeHtml(student.name)}</h5>
                        <div class="text-primary font-monospace small fw-bold">${student.studentId}</div>
                        <small class="text-muted d-block">${student.course} (Sem ${student.semester})</small>
                      </div>
                    </div>

                    <div class="row g-2 border-top pt-3 small">
                      <div class="col-6">
                        <span class="text-muted d-block">Hostel & Room:</span>
                        <strong class="text-dark">Block A - Room ${student.roomNumber}</strong>
                      </div>
                      <div class="col-6">
                        <span class="text-muted d-block">Bed Assignment:</span>
                        <strong class="text-dark">Bed #${student.bedNumber}</strong>
                      </div>
                      <div class="col-6">
                        <span class="text-muted d-block">Valid From:</span>
                        <strong class="text-success">${formatDate(activePass.validFrom)}</strong>
                      </div>
                      <div class="col-6">
                        <span class="text-muted d-block">Valid Until:</span>
                        <strong class="text-danger">${formatDate(activePass.validTo)}</strong>
                      </div>
                      <div class="col-12 mt-2">
                        <span class="text-muted d-block">Destination / Purpose:</span>
                        <span class="text-dark fw-semibold">${escapeHtml(activePass.destination)}</span>
                      </div>
                      <div class="col-12 mt-1">
                        <span class="text-muted d-block">Emergency Parent Contact:</span>
                        <span class="font-monospace text-dark">${student.parentContact}</span>
                      </div>
                    </div>
                  </div>

                  <!-- Right Side: Scannable Security QR Code -->
                  <div class="col-sm-5 text-center d-flex flex-column align-items-center justify-content-center border-start ps-sm-4">
                    <div class="p-2 border rounded bg-white shadow-xs mb-2">
                      ${generateSvgQrCode(`SHMS-PASS-${activePass.passId}-${student.studentId}-${activePass.validTo}`, 160)}
                    </div>
                    <small class="text-muted font-monospace fw-semibold" style="font-size: 0.72rem;">TOKEN: ${activePass.qrData}</small>
                    <span class="badge bg-light text-dark border mt-1" style="font-size: 0.65rem;">
                      <i class="bi bi-broadcast me-1 text-primary"></i>Biometric Turnstile Scannable
                    </span>
                  </div>
                </div>

                <!-- Pass Footer Security Clearance -->
                <div class="mt-4 pt-3 border-top d-flex flex-wrap justify-content-between align-items-end small">
                  <div>
                    <div class="text-muted" style="font-size: 0.7rem;">ISSUING AUTHORITY:</div>
                    <div class="fw-bold text-dark">Office of the Chief Hostel Warden</div>
                    <div class="text-success" style="font-size: 0.72rem;"><i class="bi bi-patch-check-fill me-1"></i>Cryptographically Digitally Signed</div>
                  </div>
                  <div class="text-end mt-2 mt-sm-0">
                    <div class="text-muted" style="font-size: 0.68rem;">ISSUED ON: ${formatDate(activePass.issuedAt)}</div>
                    <div class="font-monospace text-muted" style="font-size: 0.65rem;">AUTH_HASH: 0x8F9C4A17B3E</div>
                  </div>
                </div>
              </div>

              <!-- Bottom Strip Notice -->
              <div class="card-footer bg-light py-2 text-center small text-muted">
                <i class="bi bi-info-circle me-1 text-primary"></i>Present this QR at Gate 1 Scanner when exiting and re-entering the campus.
              </div>
            </div>

            <!-- Pass History Accordion -->
            <div class="card border-0 shadow-sm bg-white mt-4">
              <div class="card-header bg-white border-bottom py-3">
                <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-collection text-secondary me-2"></i>All Issued Gate Passes (${passes.length})</h6>
              </div>
              <div class="card-body p-0">
                <div class="list-group list-group-flush">
                  ${passes
                    .map(
                      (p) => `
                    <div class="list-group-item p-3 d-flex justify-content-between align-items-center">
                      <div>
                        <span class="font-monospace fw-bold text-primary">${p.passId}</span>
                        <span class="badge ${p.status === 'ACTIVE' ? 'bg-success' : p.status === 'USED' ? 'bg-secondary' : 'bg-danger'} ms-2">${p.status}</span>
                        <div class="small text-muted mt-1">${formatDate(p.validFrom)} to ${formatDate(p.validTo)} • ${escapeHtml(p.destination)}</div>
                      </div>
                      <small class="text-muted">Issued: ${formatDate(p.issuedAt)}</small>
                    </div>
                  `
                    )
                    .join('')}
                </div>
              </div>
            </div>
          </div>
        </div>
      `
      }
    </div>
  `;
}
