/**
 * Smart Hostel Management System - Student Dashboard
 */

import { authService } from '../../services/authService';
import { dataService } from '../../services/dataService';
import { formatCurrency, formatDate, escapeHtml, getRoomStatusColor } from '../../utils/helpers';

export function renderStudentDashboard(): string {
  const session = authService.getCurrentSession();
  const student = dataService.getStudent(session.studentId || 'STU-1021');
  if (!student) {
    return '<div class="alert alert-danger m-4">Student profile not found.</div>';
  }

  const hostel = dataService.getHostel(student.hostelId);
  const room = dataService.getRoom(`${student.hostelId}_R${student.roomNumber}`);
  const roommates = dataService.getRoommates(student.hostelId, student.roomNumber, student.studentId);
  const myComplaints = dataService.getComplaints(student.studentId);
  const pendingComplaints = myComplaints.filter((c) => c.status !== 'RESOLVED' && c.status !== 'CLOSED');
  const myLeaves = dataService.getLeaveRequests(student.studentId);
  const latestLeave = myLeaves[0];
  const myGatePasses = dataService.getGatePasses(student.studentId);
  const activeGatePass = myGatePasses.find((g) => g.status === 'ACTIVE');
  const myFees = dataService.getFeePayments(student.studentId);
  const pendingFeeAmount = myFees.filter((f) => f.status === 'PENDING' || f.status === 'OVERDUE').reduce((acc, curr) => acc + curr.amount, 0);
  const latestNotices = dataService.getNotices().slice(0, 3);
  const messDays = dataService.getMessMenu();
  const todayDayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const todayMenu = messDays.find((m) => m.day === todayDayName) || messDays[0];

  const roomStatus = room ? getRoomStatusColor(room.status) : null;

  return `
    <div class="container-fluid p-3 p-md-4">
      <!-- Welcome Banner -->
      <div class="card border-0 bg-primary text-white shadow-sm mb-4 overflow-hidden position-relative">
        <div class="card-body p-4 position-relative" style="z-index: 2;">
          <div class="row align-items-center">
            <div class="col-md-8">
              <div class="d-flex align-items-center gap-2 mb-2">
                <span class="badge bg-warning text-dark fw-bold px-2 py-1">ACADEMIC YEAR 2024-25</span>
                <span class="badge bg-white bg-opacity-25 text-white">AUTUMN SEMESTER</span>
              </div>
              <h2 class="fw-bold mb-1">Welcome back, ${escapeHtml(student.name)}!</h2>
              <p class="text-white-50 mb-3 fs-6">
                ${student.course} • Semester ${student.semester} • ID: <span class="font-monospace text-warning">${student.studentId}</span>
              </p>
              <!-- Quick Room & Bed Badge -->
              <div class="d-inline-flex flex-wrap align-items-center gap-2 bg-white bg-opacity-15 p-2 px-3 rounded-3">
                <div class="d-flex align-items-center gap-1">
                  <i class="bi bi-buildings"></i>
                  <span class="fw-semibold">${hostel ? hostel.name.split('(')[0] : 'Campus Hostel'}</span>
                </div>
                <span class="text-white-50">|</span>
                <div class="d-flex align-items-center gap-1">
                  <i class="bi bi-door-closed"></i>
                  <span>Room: <strong class="text-warning">${student.roomNumber || 'Not Assigned'}</strong></span>
                </div>
                <span class="text-white-50">|</span>
                <div class="d-flex align-items-center gap-1">
                  <i class="bi bi-layout-split"></i>
                  <span>Bed: <strong class="text-warning">#${student.bedNumber || 'N/A'}</strong></span>
                </div>
              </div>
            </div>
            <div class="col-md-4 text-md-end mt-3 mt-md-0">
              <img src="${student.photo}" alt="${student.name}" class="rounded-circle border border-3 border-white shadow" style="width: 84px; height: 84px; object-fit: cover;">
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Action Buttons -->
      <div class="card border-0 shadow-sm mb-4 bg-white">
        <div class="card-body p-3">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
            <span class="small fw-bold text-muted text-uppercase tracking-wider">Quick Actions:</span>
            <div class="d-flex flex-wrap gap-2">
              <a href="#my-room" class="btn btn-sm btn-outline-primary nav-link-route" data-route="my-room">
                <i class="bi bi-door-closed me-1"></i>View My Room
              </a>
              <a href="#find-my-room" class="btn btn-sm btn-outline-info text-dark nav-link-route" data-route="find-my-room">
                <i class="bi bi-signpost-2 me-1"></i>Find My Room
              </a>
              <a href="#leave" class="btn btn-sm btn-outline-success nav-link-route" data-route="leave">
                <i class="bi bi-calendar-plus me-1"></i>Apply Leave
              </a>
              <a href="#complaints" class="btn btn-sm btn-outline-warning text-dark nav-link-route" data-route="complaints">
                <i class="bi bi-chat-dots me-1"></i>Submit Complaint
              </a>
              <a href="#gate-pass" class="btn btn-sm btn-outline-purple nav-link-route" data-route="gate-pass">
                <i class="bi bi-qr-code me-1"></i>View Gate Pass
              </a>
              <a href="#notices" class="btn btn-sm btn-outline-secondary nav-link-route" data-route="notices">
                <i class="bi bi-megaphone me-1"></i>View Notices
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- KPI Summary Cards -->
      <div class="row g-3 mb-4">
        <!-- Room & Bed Status -->
        <div class="col-sm-6 col-xl-3">
          <div class="card border-0 shadow-sm h-100 bg-white">
            <div class="card-body p-3">
              <div class="d-flex align-items-center justify-content-between mb-2">
                <span class="text-muted small fw-semibold">ROOM OCCUPANCY</span>
                <span class="badge ${roomStatus ? roomStatus.badgeClass : 'bg-secondary'}">${room ? room.status : 'N/A'}</span>
              </div>
              <div class="d-flex align-items-baseline gap-2 mb-1">
                <h3 class="fw-bold mb-0 text-dark">Room ${student.roomNumber}</h3>
                <small class="text-muted">(Floor ${room ? room.floor : '2'})</small>
              </div>
              <div class="text-muted small mb-2">
                Type: <strong>${room ? room.roomType : 'Triple'}</strong> • Capacity: <strong>${room ? room.capacity : 3}</strong>
              </div>
              <div class="progress" style="height: 6px;">
                <div class="progress-bar bg-primary" role="progressbar" style="width: ${room ? (room.currentOccupancy / room.capacity) * 100 : 66}%"></div>
              </div>
              <div class="d-flex justify-content-between text-muted mt-1" style="font-size: 0.7rem;">
                <span>Occupied: ${room ? room.currentOccupancy : 2}</span>
                <span>Available: ${room ? room.capacity - room.currentOccupancy : 1}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Pending Complaints -->
        <div class="col-sm-6 col-xl-3">
          <div class="card border-0 shadow-sm h-100 bg-white">
            <div class="card-body p-3">
              <div class="d-flex align-items-center justify-content-between mb-2">
                <span class="text-muted small fw-semibold">MY COMPLAINTS</span>
                <span class="badge ${pendingComplaints.length > 0 ? 'bg-warning text-dark' : 'bg-success'}">
                  ${pendingComplaints.length > 0 ? `${pendingComplaints.length} Active` : 'All Resolved'}
                </span>
              </div>
              <div class="d-flex align-items-baseline gap-2 mb-1">
                <h3 class="fw-bold mb-0 text-dark">${myComplaints.length}</h3>
                <small class="text-muted">total logged</small>
              </div>
              <div class="text-muted small mb-3">
                ${pendingComplaints.length > 0 ? `Latest: ${escapeHtml(pendingComplaints[0].category)} (${pendingComplaints[0].status})` : 'No active maintenance issues'}
              </div>
              <a href="#complaints" class="btn btn-sm btn-light border w-100 text-primary fw-semibold nav-link-route" data-route="complaints">
                Track Complaints <i class="bi bi-arrow-right ms-1"></i>
              </a>
            </div>
          </div>
        </div>

        <!-- Leave & Gate Pass Status -->
        <div class="col-sm-6 col-xl-3">
          <div class="card border-0 shadow-sm h-100 bg-white">
            <div class="card-body p-3">
              <div class="d-flex align-items-center justify-content-between mb-2">
                <span class="text-muted small fw-semibold">GATE PASS & LEAVE</span>
                <span class="badge ${activeGatePass ? 'bg-success' : latestLeave?.status === 'PENDING' ? 'bg-warning text-dark' : 'bg-secondary'}">
                  ${activeGatePass ? 'Pass Active' : latestLeave?.status || 'No Active Leave'}
                </span>
              </div>
              <div class="d-flex align-items-baseline gap-2 mb-1">
                <h3 class="fw-bold mb-0 text-dark">${activeGatePass ? 'Ready' : 'Normal'}</h3>
                <small class="text-muted">status</small>
              </div>
              <div class="text-muted small mb-3 text-truncate">
                ${
                  activeGatePass
                    ? `Pass: ${activeGatePass.passId} (Valid till ${activeGatePass.validTo.split(' ')[0]})`
                    : latestLeave
                    ? `Leave: ${latestLeave.status} for ${latestLeave.destination}`
                    : 'Resident on campus'
                }
              </div>
              <a href="#gate-pass" class="btn btn-sm btn-light border w-100 text-primary fw-semibold nav-link-route" data-route="gate-pass">
                ${activeGatePass ? 'Show QR Gate Pass' : 'Apply for Gate Pass'} <i class="bi bi-qr-code ms-1"></i>
              </a>
            </div>
          </div>
        </div>

        <!-- Hostel Fee Status -->
        <div class="col-sm-6 col-xl-3">
          <div class="card border-0 shadow-sm h-100 bg-white">
            <div class="card-body p-3">
              <div class="d-flex align-items-center justify-content-between mb-2">
                <span class="text-muted small fw-semibold">HOSTEL FEE DUES</span>
                <span class="badge ${pendingFeeAmount === 0 ? 'bg-success' : 'bg-warning text-dark'}">
                  ${pendingFeeAmount === 0 ? 'Cleared' : 'Due Soon'}
                </span>
              </div>
              <div class="d-flex align-items-baseline gap-2 mb-1">
                <h3 class="fw-bold mb-0 ${pendingFeeAmount > 0 ? 'text-danger' : 'text-success'}">
                  ${formatCurrency(pendingFeeAmount)}
                </h3>
                <small class="text-muted">due</small>
              </div>
              <div class="text-muted small mb-3">
                ${pendingFeeAmount > 0 ? 'Maintenance & Fiber Wi-Fi Fee' : 'All semester dues paid'}
              </div>
              <a href="#fees" class="btn btn-sm btn-light border w-100 text-primary fw-semibold nav-link-route" data-route="fees">
                View Ledger & Pay <i class="bi bi-credit-card ms-1"></i>
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content Grid -->
      <div class="row g-4">
        <!-- Left Column: Roommates & Today's Mess Menu -->
        <div class="col-lg-8">
          <!-- Roommates Card -->
          <div class="card border-0 shadow-sm mb-4 bg-white">
            <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
              <div>
                <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-people-fill text-primary me-2"></i>My Roommates (Room ${student.roomNumber})</h6>
                <small class="text-muted">Connected residents sharing Room ${student.roomNumber}</small>
              </div>
              <a href="#compatibility" class="btn btn-sm btn-outline-primary nav-link-route" data-route="compatibility">
                <i class="bi bi-heart-pulse me-1"></i>Compatibility Quiz
              </a>
            </div>
            <div class="card-body p-3">
              <div class="row g-3">
                <!-- Self Card -->
                <div class="col-md-6">
                  <div class="border rounded p-3 bg-light bg-opacity-50 h-100">
                    <div class="d-flex align-items-center gap-3">
                      <img src="${student.photo}" alt="${student.name}" class="rounded-circle border" style="width: 48px; height: 48px; object-fit: cover;">
                      <div class="flex-grow-1 min-w-0">
                        <div class="d-flex align-items-center gap-1">
                          <span class="fw-bold text-dark text-truncate">${escapeHtml(student.name)}</span>
                          <span class="badge bg-primary" style="font-size: 0.65rem;">You (Bed #${student.bedNumber})</span>
                        </div>
                        <div class="text-muted small">${student.course.split(' ')[0]} • Sem ${student.semester}</div>
                        <div class="text-secondary small font-monospace"><i class="bi bi-telephone me-1"></i>${student.phone}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Roommate Cards -->
                ${
                  roommates.length === 0
                    ? `
                  <div class="col-md-6">
                    <div class="border rounded border-dashed p-3 h-100 d-flex flex-column justify-content-center text-center text-muted">
                      <i class="bi bi-person-plus fs-3 mb-1"></i>
                      <div class="small fw-semibold">Bed #2 & Bed #3 Available</div>
                      <small>No other roommates currently assigned to this room.</small>
                    </div>
                  </div>
                `
                    : roommates
                        .map(
                          (mate) => `
                  <div class="col-md-6">
                    <div class="border rounded p-3 bg-white shadow-xs h-100">
                      <div class="d-flex align-items-center gap-3">
                        <img src="${mate.photo}" alt="${mate.name}" class="rounded-circle border" style="width: 48px; height: 48px; object-fit: cover;">
                        <div class="flex-grow-1 min-w-0">
                          <div class="d-flex align-items-center gap-1">
                            <span class="fw-bold text-dark text-truncate">${escapeHtml(mate.name)}</span>
                            <span class="badge bg-secondary" style="font-size: 0.65rem;">Bed #${mate.bedNumber}</span>
                          </div>
                          <div class="text-muted small">${mate.course.split(' ')[0]} • Sem ${mate.semester}</div>
                          <div class="text-secondary small font-monospace"><i class="bi bi-telephone me-1"></i>${mate.phone}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                `
                        )
                        .join('')
                }
              </div>
            </div>
          </div>

          <!-- Today's Mess Menu Card -->
          <div class="card border-0 shadow-sm mb-4 bg-white">
            <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
              <div>
                <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-egg-fried text-warning me-2"></i>Today's Mess Menu (${todayMenu.day})</h6>
                <small class="text-muted">Central Dining Hall • Vegetarian & Non-Veg Options</small>
              </div>
              <a href="#mess" class="btn btn-sm btn-outline-warning text-dark nav-link-route" data-route="mess">
                Weekly Schedule <i class="bi bi-arrow-right ms-1"></i>
              </a>
            </div>
            <div class="card-body p-3">
              <div class="row g-2">
                <div class="col-sm-6 col-md-3">
                  <div class="p-3 border rounded bg-light h-100">
                    <span class="badge bg-warning text-dark mb-2">BREAKFAST (07:30 - 09:30 AM)</span>
                    <p class="small text-secondary mb-0">${escapeHtml(todayMenu.breakfast)}</p>
                  </div>
                </div>
                <div class="col-sm-6 col-md-3">
                  <div class="p-3 border rounded bg-light h-100">
                    <span class="badge bg-primary mb-2">LUNCH (12:30 - 02:30 PM)</span>
                    <p class="small text-secondary mb-0">${escapeHtml(todayMenu.lunch)}</p>
                  </div>
                </div>
                <div class="col-sm-6 col-md-3">
                  <div class="p-3 border rounded bg-light h-100">
                    <span class="badge bg-secondary mb-2">SNACKS (05:00 - 06:00 PM)</span>
                    <p class="small text-secondary mb-0">${escapeHtml(todayMenu.snacks)}</p>
                  </div>
                </div>
                <div class="col-sm-6 col-md-3">
                  <div class="p-3 border rounded bg-light h-100">
                    <span class="badge bg-dark mb-2">DINNER (07:30 - 09:45 PM)</span>
                    <p class="small text-secondary mb-0">${escapeHtml(todayMenu.dinner)}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column: Emergency & Latest Notices -->
        <div class="col-lg-4">
          <!-- Emergency Quick Access Box -->
          <div class="card border-danger border-opacity-50 shadow-sm mb-4 bg-danger bg-opacity-10">
            <div class="card-body p-3">
              <div class="d-flex align-items-center justify-content-between mb-2">
                <h6 class="fw-bold text-danger mb-0 d-flex align-items-center gap-1">
                  <i class="bi bi-shield-fill-exclamation"></i> 24x7 Emergency Helpline
                </h6>
                <span class="badge bg-danger text-white">HOTLINE</span>
              </div>
              <p class="small text-muted mb-3">Instant touch-to-call direct lines for security, health and hostel warden.</p>
              <div class="d-grid gap-2">
                <a href="tel:+919876543210" class="btn btn-sm btn-white border border-danger text-danger bg-white d-flex align-items-center justify-content-between shadow-xs">
                  <span><i class="bi bi-person-badge-fill me-2"></i>Chief Warden</span>
                  <strong class="font-monospace">+91 98765 43210</strong>
                </a>
                <a href="tel:+919876543211" class="btn btn-sm btn-white border border-danger text-danger bg-white d-flex align-items-center justify-content-between shadow-xs">
                  <span><i class="bi bi-shield-shaded me-2"></i>Main Gate Security</span>
                  <strong class="font-monospace">+91 98765 43211</strong>
                </a>
                <a href="tel:108" class="btn btn-sm btn-danger text-white d-flex align-items-center justify-content-between shadow-xs">
                  <span><i class="bi bi-hospital-fill me-2"></i>Ambulance / Medical</span>
                  <strong class="font-monospace">108 / Ext 4499</strong>
                </a>
              </div>
            </div>
          </div>

          <!-- Latest Notices Card -->
          <div class="card border-0 shadow-sm bg-white mb-4">
            <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
              <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-megaphone-fill text-info me-2"></i>Latest Notices</h6>
              <a href="#notices" class="text-decoration-none small fw-semibold text-primary nav-link-route" data-route="notices">View All</a>
            </div>
            <div class="card-body p-0">
              <div class="list-group list-group-flush">
                ${latestNotices
                  .map(
                    (not) => `
                  <div class="list-group-item p-3 ${not.isImportant ? 'bg-warning bg-opacity-10 border-start border-3 border-warning' : ''}">
                    <div class="d-flex justify-content-between align-items-start mb-1">
                      <span class="badge ${not.isImportant ? 'bg-warning text-dark' : 'bg-light text-secondary border'}">${not.category}</span>
                      <small class="text-muted" style="font-size: 0.7rem;">${formatDate(not.date)}</small>
                    </div>
                    <div class="fw-bold small text-dark mb-1">${escapeHtml(not.title)}</div>
                    <p class="text-muted mb-0 text-truncate-2" style="font-size: 0.78rem;">${escapeHtml(not.content)}</p>
                  </div>
                `
                  )
                  .join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
