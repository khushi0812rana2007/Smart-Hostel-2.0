/**
 * Smart Hostel Management System - Admin / Warden Dashboard
 */

import { authService } from '../../services/authService';
import { dataService } from '../../services/dataService';
import { formatCurrency, formatDate, escapeHtml } from '../../utils/helpers';

export function renderAdminDashboard(): string {
  const session = authService.getCurrentSession();
  const hostels = dataService.getHostels();
  const rooms = dataService.getRooms();
  const students = dataService.getStudents();
  const complaints = dataService.getComplaints();
  const leaves = dataService.getLeaveRequests();
  const fees = dataService.getFeePayments();

  // Metrics
  const totalStudents = students.length;
  const totalHostels = hostels.length;
  const totalRooms = rooms.length;
  const totalBeds = rooms.reduce((acc, r) => acc + r.capacity, 0);
  const occupiedBeds = rooms.reduce((acc, r) => acc + r.currentOccupancy, 0);
  const availableBeds = totalBeds - occupiedBeds;
  const occupancyPercentage = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;
  const maintenanceRooms = rooms.filter((r) => r.status === 'Maintenance').length;

  const pendingComplaints = complaints.filter((c) => c.status === 'SUBMITTED' || c.status === 'UNDER REVIEW');
  const pendingLeaves = leaves.filter((l) => l.status === 'PENDING');
  const overdueFees = fees.filter((f) => f.status === 'OVERDUE' || f.status === 'PENDING');
  const overdueAmount = overdueFees.reduce((acc, f) => acc + f.amount, 0);

  // Category counts for complaints
  const complaintCategories: Record<string, number> = {};
  complaints.forEach((c) => {
    complaintCategories[c.category] = (complaintCategories[c.category] || 0) + 1;
  });

  return `
    <div class="container-fluid p-3 p-md-4" id="adminDashboardContainer">
      <!-- Welcome Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><span class="badge bg-success">WARDEN PORTAL</span></li>
              <li class="breadcrumb-item active" aria-current="page">Executive Dashboard</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-dark mb-0">Hostel Administration & Analytics</h3>
          <p class="text-muted small mb-0">Logged in as: <strong>${escapeHtml(session.name)}</strong> (${session.designation})</p>
        </div>
        <div class="d-flex flex-wrap gap-2">
          <a href="#smart-allocation" class="btn btn-primary btn-sm fw-semibold nav-link-route" data-route="smart-allocation">
            <i class="bi bi-magic me-1"></i>Smart Room Allocation
          </a>
          <a href="#viva-guide" class="btn btn-outline-info text-dark btn-sm fw-semibold nav-link-route" data-route="viva-guide">
            <i class="bi bi-database me-1"></i>MySQL / Viva Guide
          </a>
        </div>
      </div>

      <!-- Quick Action Navigation Bar -->
      <div class="card border-0 shadow-sm mb-4 bg-white">
        <div class="card-body p-3">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
            <span class="small fw-bold text-muted text-uppercase">Warden Controls:</span>
            <div class="d-flex flex-wrap gap-2">
              <a href="#students" class="btn btn-sm btn-outline-secondary nav-link-route" data-route="students">
                <i class="bi bi-mortarboard me-1"></i>Students Directory
              </a>
              <a href="#rooms" class="btn btn-sm btn-outline-secondary nav-link-route" data-route="rooms">
                <i class="bi bi-grid-3x3-gap me-1"></i>Room Grid
              </a>
              <a href="#admin-complaints" class="btn btn-sm btn-outline-warning text-dark nav-link-route" data-route="admin-complaints">
                <i class="bi bi-tools me-1"></i>Complaints (${pendingComplaints.length})
              </a>
              <a href="#complaint-heatmap" class="btn btn-sm btn-outline-danger nav-link-route" data-route="complaint-heatmap">
                <i class="bi bi-bar-chart-steps me-1"></i>Complaint Heatmap
              </a>
              <a href="#admin-leave" class="btn btn-sm btn-outline-danger nav-link-route" data-route="admin-leave">
                <i class="bi bi-calendar-check me-1"></i>Leave Approvals (${pendingLeaves.length})
              </a>
              <a href="#admin-gate-passes" class="btn btn-sm btn-outline-success nav-link-route" data-route="admin-gate-passes">
                <i class="bi bi-qr-code me-1"></i>Issued Passes
              </a>
              <a href="#reports" class="btn btn-sm btn-outline-primary nav-link-route" data-route="reports">
                <i class="bi bi-file-earmark-text me-1"></i>Reports & Exports
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- KPI Metrics Grid -->
      <div class="row g-3 mb-4">
        <!-- Total Students -->
        <div class="col-6 col-md-4 col-xl-2">
          <div class="card border-0 shadow-sm bg-white p-3 h-100">
            <div class="d-flex justify-content-between align-items-center mb-1">
              <span class="text-muted small fw-bold">RESIDENTS</span>
              <i class="bi bi-mortarboard-fill text-primary"></i>
            </div>
            <h3 class="fw-bold text-dark mb-0">${totalStudents}</h3>
            <small class="text-muted">Registered Students</small>
          </div>
        </div>

        <!-- Total Rooms -->
        <div class="col-6 col-md-4 col-xl-2">
          <div class="card border-0 shadow-sm bg-white p-3 h-100">
            <div class="d-flex justify-content-between align-items-center mb-1">
              <span class="text-muted small fw-bold">TOTAL ROOMS</span>
              <i class="bi bi-door-closed-fill text-secondary"></i>
            </div>
            <h3 class="fw-bold text-dark mb-0">${totalRooms}</h3>
            <small class="text-muted">${totalHostels} Blocks (${maintenanceRooms} in repair)</small>
          </div>
        </div>

        <!-- Bed Capacity & Occupancy -->
        <div class="col-6 col-md-4 col-xl-2">
          <div class="card border-0 shadow-sm bg-white p-3 h-100">
            <div class="d-flex justify-content-between align-items-center mb-1">
              <span class="text-muted small fw-bold">BED OCCUPANCY</span>
              <i class="bi bi-pie-chart-fill text-info"></i>
            </div>
            <h3 class="fw-bold text-primary mb-0">${occupancyPercentage}%</h3>
            <small class="text-muted">${occupiedBeds} of ${totalBeds} filled</small>
          </div>
        </div>

        <!-- Vacant Available Beds -->
        <div class="col-6 col-md-4 col-xl-2">
          <div class="card border-0 shadow-sm bg-white p-3 h-100">
            <div class="d-flex justify-content-between align-items-center mb-1">
              <span class="text-muted small fw-bold">VACANT BEDS</span>
              <i class="bi bi-check-circle-fill text-success"></i>
            </div>
            <h3 class="fw-bold text-success mb-0">${availableBeds}</h3>
            <small class="text-muted">Ready for allocation</small>
          </div>
        </div>

        <!-- Pending Complaints -->
        <div class="col-6 col-md-4 col-xl-2">
          <div class="card border-0 shadow-sm bg-white p-3 h-100">
            <div class="d-flex justify-content-between align-items-center mb-1">
              <span class="text-muted small fw-bold">COMPLAINTS</span>
              <i class="bi bi-exclamation-triangle-fill text-warning"></i>
            </div>
            <h3 class="fw-bold ${pendingComplaints.length > 0 ? 'text-warning' : 'text-success'} mb-0">
              ${pendingComplaints.length}
            </h3>
            <small class="text-muted">Pending resolution</small>
          </div>
        </div>

        <!-- Pending Leaves -->
        <div class="col-6 col-md-4 col-xl-2">
          <div class="card border-0 shadow-sm bg-white p-3 h-100">
            <div class="d-flex justify-content-between align-items-center mb-1">
              <span class="text-muted small fw-bold">LEAVE QUEUE</span>
              <i class="bi bi-calendar-event-fill text-danger"></i>
            </div>
            <h3 class="fw-bold ${pendingLeaves.length > 0 ? 'text-danger' : 'text-success'} mb-0">
              ${pendingLeaves.length}
            </h3>
            <small class="text-muted">Requests to verify</small>
          </div>
        </div>
      </div>

      <!-- Visual Analytics & Charts Section -->
      <div class="row g-4 mb-4">
        <!-- Hostel Block Occupancy Comparison -->
        <div class="col-lg-6">
          <div class="card border-0 shadow-sm bg-white h-100">
            <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
              <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-buildings text-primary me-2"></i>Block-wise Occupancy & Capacity</h6>
              <span class="badge bg-light text-muted border">Live Database</span>
            </div>
            <div class="card-body p-4">
              <div class="d-flex flex-column gap-4">
                ${hostels
                  .map((h) => {
                    const blockRooms = rooms.filter((r) => r.hostelId === h.id);
                    const blockBeds = blockRooms.reduce((a, b) => a + b.capacity, 0);
                    const blockOcc = blockRooms.reduce((a, b) => a + b.currentOccupancy, 0);
                    const blockPct = blockBeds > 0 ? Math.round((blockOcc / blockBeds) * 100) : 0;

                    return `
                    <div>
                      <div class="d-flex justify-content-between align-items-center mb-1">
                        <div>
                          <strong class="text-dark">${h.name}</strong>
                          <span class="badge bg-light text-dark border ms-2">${h.type}</span>
                        </div>
                        <span class="small fw-bold text-primary">${blockOcc}/${blockBeds} Beds (${blockPct}%)</span>
                      </div>
                      <div class="progress" style="height: 12px;">
                        <div class="progress-bar ${
                          blockPct > 85 ? 'bg-danger' : blockPct > 60 ? 'bg-primary' : 'bg-success'
                        }" role="progressbar" style="width: ${blockPct}%;"></div>
                      </div>
                      <div class="d-flex justify-content-between text-muted mt-1 small" style="font-size: 0.72rem;">
                        <span>Rooms: ${blockRooms.length}</span>
                        <span>Available: ${blockBeds - blockOcc} beds</span>
                      </div>
                    </div>
                  `;
                  })
                  .join('')}
              </div>
            </div>
          </div>
        </div>

        <!-- Issue Categories Distribution -->
        <div class="col-lg-6">
          <div class="card border-0 shadow-sm bg-white h-100">
            <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
              <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-pie-chart text-warning me-2"></i>Complaints Breakdown by Category</h6>
              <a href="#complaint-heatmap" class="small text-primary text-decoration-none nav-link-route" data-route="complaint-heatmap">View Heatmap</a>
            </div>
            <div class="card-body p-4">
              <div class="row g-3">
                ${Object.entries(complaintCategories)
                  .map(([cat, count]) => {
                    const pct = Math.round((count / complaints.length) * 100) || 0;
                    return `
                    <div class="col-sm-6">
                      <div class="p-3 border rounded bg-light">
                        <div class="d-flex justify-content-between align-items-center mb-1">
                          <span class="small fw-bold text-dark">${cat}</span>
                          <span class="badge bg-white text-dark border">${count} issues</span>
                        </div>
                        <div class="progress" style="height: 6px;">
                          <div class="progress-bar bg-warning text-dark" role="progressbar" style="width: ${pct}%;"></div>
                        </div>
                        <small class="text-muted mt-1 d-block" style="font-size: 0.68rem;">${pct}% of all logged issues</small>
                      </div>
                    </div>
                  `;
                  })
                  .join('')}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Action Queues Grid: Pending Leaves & Pending Complaints -->
      <div class="row g-4">
        <!-- Leave Approval Queue -->
        <div class="col-lg-6">
          <div class="card border-0 shadow-sm bg-white h-100">
            <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
              <h6 class="fw-bold mb-0 text-dark">
                <i class="bi bi-clock-history text-danger me-2"></i>Pending Leave Requests (${pendingLeaves.length})
              </h6>
              <a href="#admin-leave" class="small text-primary text-decoration-none nav-link-route" data-route="admin-leave">Open Leave Desk</a>
            </div>
            <div class="card-body p-0">
              <div class="list-group list-group-flush">
                ${
                  pendingLeaves.length === 0
                    ? '<div class="p-4 text-center text-muted small">No pending leave requests.</div>'
                    : pendingLeaves.map(
                        (l) => `
                    <div class="list-group-item p-3 d-flex justify-content-between align-items-center">
                      <div>
                        <div class="fw-bold text-dark small">${escapeHtml(l.studentName)} (${l.studentId})</div>
                        <div class="text-muted small">To: ${escapeHtml(l.destination)} • ${formatDate(l.startDate)} - ${formatDate(l.endDate)}</div>
                        <small class="text-secondary">Reason: ${escapeHtml(l.reason)}</small>
                      </div>
                      <div class="d-flex gap-1">
                        <button type="button" class="btn btn-sm btn-success quick-approve-leave-btn" data-leave-id="${l.leaveId}">
                          <i class="bi bi-check-lg"></i> Approve
                        </button>
                        <button type="button" class="btn btn-sm btn-outline-danger quick-reject-leave-btn" data-leave-id="${l.leaveId}">
                          <i class="bi bi-x-lg"></i>
                        </button>
                      </div>
                    </div>
                  `
                      )
                }
              </div>
            </div>
          </div>
        </div>

        <!-- Urgent Complaints Queue -->
        <div class="col-lg-6">
          <div class="card border-0 shadow-sm bg-white h-100">
            <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
              <h6 class="fw-bold mb-0 text-dark">
                <i class="bi bi-tools text-warning me-2"></i>Actionable Complaints (${pendingComplaints.length})
              </h6>
              <a href="#admin-complaints" class="small text-primary text-decoration-none nav-link-route" data-route="admin-complaints">Open Complaints</a>
            </div>
            <div class="card-body p-0">
              <div class="list-group list-group-flush">
                ${
                  pendingComplaints.length === 0
                    ? '<div class="p-4 text-center text-muted small">All maintenance complaints resolved.</div>'
                    : pendingComplaints.map(
                        (c) => `
                    <div class="list-group-item p-3 d-flex justify-content-between align-items-center">
                      <div>
                        <div class="d-flex align-items-center gap-1">
                          <span class="badge bg-light text-dark border">${c.category}</span>
                          <span class="fw-bold text-dark small">Room ${c.roomNumber}</span>
                          <span class="badge ${c.priority === 'Urgent' ? 'bg-danger' : 'bg-warning text-dark'}" style="font-size: 0.65rem;">${c.priority}</span>
                        </div>
                        <div class="text-secondary small mt-1 text-truncate" style="max-width: 280px;">${escapeHtml(c.description)}</div>
                        <small class="text-muted">Reported by ${escapeHtml(c.studentName)} on ${formatDate(c.date)}</small>
                      </div>
                      <button type="button" class="btn btn-sm btn-outline-primary admin-update-complaint-btn" data-complaint-id="${c.complaintId}">
                        Assign / Update
                      </button>
                    </div>
                  `
                      )
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
