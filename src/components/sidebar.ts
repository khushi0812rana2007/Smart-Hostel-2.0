/**
 * Smart Hostel Management System - Sidebar Component
 * Renders role-aware sidebar navigation links with active state badges
 */

import { authService } from '../services/authService';
import { dataService } from '../services/dataService';

export function renderSidebar(currentRoute: string): string {
  const session = authService.getCurrentSession();
  const isStudent = session.role === 'STUDENT';

  // Compute live badges
  const pendingComplaints = dataService.getComplaints().filter((c) => c.status === 'SUBMITTED' || c.status === 'UNDER REVIEW').length;
  const pendingLeaves = dataService.getLeaveRequests().filter((l) => l.status === 'PENDING').length;
  const activeGatePasses = dataService.getGatePasses().filter((g) => g.status === 'ACTIVE').length;
  const pendingFees = dataService.getFeePayments().filter((f) => f.status === 'PENDING' || f.status === 'OVERDUE').length;

  interface SidebarLink {
    route: string;
    label: string;
    icon: string;
    badge?: string;
    badgeClass?: string;
    count?: number;
    countClass?: string;
  }

  const studentLinks: SidebarLink[] = [
    { route: 'dashboard', label: 'Dashboard', icon: 'bi-grid-1x2-fill' },
    { route: 'my-profile', label: 'My Profile', icon: 'bi-person-badge-fill' },
    { route: 'my-room', label: 'My Room', icon: 'bi-door-closed-fill' },
    { route: 'hostel-map', label: 'Hostel Map', icon: 'bi-map-fill', badge: 'Interactive', badgeClass: 'bg-primary' },
    { route: 'find-my-room', label: 'Find My Room', icon: 'bi-signpost-2-fill', badge: 'Route', badgeClass: 'bg-info text-dark' },
    { route: 'leave', label: 'Leave Requests', icon: 'bi-calendar-check-fill' },
    { route: 'gate-pass', label: 'Digital Gate Pass', icon: 'bi-qr-code', badge: 'QR Pass', badgeClass: 'bg-success' },
    { route: 'complaints', label: 'My Complaints', icon: 'bi-chat-left-dots-fill' },
    { route: 'fees', label: 'Hostel Fees', icon: 'bi-credit-card-fill' },
    { route: 'mess', label: 'Mess & Feedback', icon: 'bi-cup-hot-fill' },
    { route: 'notices', label: 'Notices Board', icon: 'bi-megaphone-fill' },
    { route: 'emergency', label: 'Emergency Center', icon: 'bi-shield-exclamation', badge: '24x7', badgeClass: 'bg-danger' },
    { route: 'visitors', label: 'Visitor Info', icon: 'bi-people-fill' },
    { route: 'compatibility', label: 'Roommate Quiz', icon: 'bi-heart-half', badge: 'AI Match', badgeClass: 'bg-purple text-white' },
  ];

  const adminLinks: SidebarLink[] = [
    { route: 'dashboard', label: 'Admin Dashboard', icon: 'bi-speedometer2' },
    { route: 'students', label: 'Student Directory', icon: 'bi-mortarboard-fill' },
    { route: 'hostels', label: 'Hostels & Blocks', icon: 'bi-buildings-fill' },
    { route: 'rooms', label: 'Rooms & Bed Grid', icon: 'bi-grid-3x3-gap-fill' },
    { route: 'smart-allocation', label: 'Smart Allocation', icon: 'bi-magic', badge: 'Smart', badgeClass: 'bg-primary' },
    { route: 'admin-complaints', label: 'Complaints Desk', icon: 'bi-exclamation-triangle-fill', count: pendingComplaints, countClass: 'bg-warning text-dark' },
    { route: 'complaint-heatmap', label: 'Complaint Heatmap', icon: 'bi-bar-chart-steps', badge: 'Analytics', badgeClass: 'bg-danger' },
    { route: 'admin-leave', label: 'Leave Approvals', icon: 'bi-calendar2-week-fill', count: pendingLeaves, countClass: 'bg-danger' },
    { route: 'admin-gate-passes', label: 'Issued Gate Passes', icon: 'bi-qr-code-scan', count: activeGatePasses, countClass: 'bg-success' },
    { route: 'admin-fees', label: 'Fee Management', icon: 'bi-cash-stack', count: pendingFees, countClass: 'bg-warning text-dark' },
    { route: 'admin-notices', label: 'Notice Publisher', icon: 'bi-broadcast' },
    { route: 'admin-mess', label: 'Mess Menu & Ratings', icon: 'bi-egg-fried' },
    { route: 'admin-maintenance', label: 'Maintenance Tasks', icon: 'bi-wrench-adjustable-circle-fill' },
    { route: 'admin-visitors', label: 'Visitors Gate Log', icon: 'bi-person-lines-fill' },
    { route: 'reports', label: 'Reports & Exports', icon: 'bi-file-earmark-bar-graph-fill' },
    { route: 'viva-guide', label: 'MySQL / Viva Special', icon: 'bi-database-fill-gear', badge: '200M', badgeClass: 'bg-success' },
  ];

  const links = isStudent ? studentLinks : adminLinks;

  return `
    <!-- Desktop Sidebar -->
    <aside class="sidebar-container bg-white border-end d-none d-lg-flex flex-column flex-shrink-0" style="width: 250px; min-height: calc(100vh - 56px); z-index: 1000;">
      <!-- Role Badge Header -->
      <div class="px-3 py-3 border-bottom bg-light bg-opacity-75">
        <div class="d-flex align-items-center justify-content-between mb-1">
          <span class="badge ${isStudent ? 'bg-primary' : 'bg-success'} text-uppercase tracking-wider" style="font-size: 0.7rem;">
            ${isStudent ? 'Student Workspace' : 'Warden / Admin Workspace'}
          </span>
          <span class="badge bg-light text-muted border font-monospace" style="font-size: 0.65rem;">v2.4</span>
        </div>
        <div class="small fw-bold text-truncate text-dark">${session.name}</div>
        <div class="text-muted mb-2" style="font-size: 0.72rem;">${session.designation || (isStudent ? 'B.Tech CSE - Sem 3' : 'Hostel Administration')}</div>

        <!-- Direct Portal Switcher Pills -->
        <div class="btn-group btn-group-sm w-100 shadow-xs" role="group" aria-label="Portal Mode Selection">
          <button type="button" class="btn ${isStudent ? 'btn-primary active fw-semibold' : 'btn-outline-secondary bg-white text-dark'} role-switch-btn" data-set-role="STUDENT" style="font-size: 0.75rem;">
            <i class="bi bi-mortarboard-fill me-1"></i>Student
          </button>
          <button type="button" class="btn ${!isStudent ? 'btn-success active fw-semibold text-white' : 'btn-outline-secondary bg-white text-dark'} role-switch-btn" data-set-role="ADMIN" style="font-size: 0.75rem;">
            <i class="bi bi-shield-lock-fill me-1"></i>Admin
          </button>
        </div>
      </div>

      <!-- Nav Links -->
      <div class="flex-grow-1 overflow-y-auto py-2">
        <div class="list-group list-group-flush px-2 gap-1" id="sidebarNavList">
          ${links
            .map((item) => {
              const isActive = currentRoute === item.route;
              return `
                <a href="#${item.route}" 
                   class="list-group-item list-group-item-action d-flex align-items-center justify-content-between rounded px-3 py-2 border-0 ${
                     isActive ? 'bg-primary text-white fw-semibold shadow-sm' : 'text-secondary hover-bg-light'
                   } nav-link-route" 
                   data-route="${item.route}">
                  <span class="d-flex align-items-center gap-2">
                    <i class="bi ${item.icon} ${isActive ? 'text-white' : 'text-primary opacity-75'} fs-6"></i>
                    <span style="font-size: 0.88rem;">${item.label}</span>
                  </span>
                  ${
                    item.badge
                      ? `<span class="badge ${isActive ? 'bg-light text-primary' : item.badgeClass}" style="font-size: 0.62rem;">${item.badge}</span>`
                      : ''
                  }
                  ${
                    item.count !== undefined && item.count > 0
                      ? `<span class="badge rounded-pill ${item.countClass || 'bg-secondary'}" style="font-size: 0.65rem;">${item.count}</span>`
                      : ''
                  }
                </a>
              `;
            })
            .join('')}
        </div>
      </div>

      <!-- Sidebar Footer -->
      <div class="p-3 border-top bg-light bg-opacity-50 mt-auto">
        <div class="d-flex align-items-center justify-content-between">
          <div>
            <div class="fw-bold" style="font-size: 0.75rem;">HOSTEL HELPLINE</div>
            <div class="text-muted font-monospace" style="font-size: 0.72rem;">Ext: 4401 / 4402</div>
          </div>
          <a href="#emergency" class="btn btn-outline-danger btn-sm p-1 px-2 nav-link-route" data-route="emergency" title="Emergency Contacts">
            <i class="bi bi-telephone-fill"></i> SOS
          </a>
        </div>
      </div>
    </aside>

    <!-- Mobile Offcanvas Sidebar -->
    <div class="offcanvas offcanvas-start bg-white" tabindex="-1" id="sidebarOffcanvas" aria-labelledby="sidebarOffcanvasLabel" style="width: 280px;">
      <div class="offcanvas-header border-bottom bg-dark text-white py-3">
        <div class="d-flex align-items-center gap-2">
          <div class="bg-primary text-white rounded p-1">
            <i class="bi bi-buildings-fill fs-5"></i>
          </div>
          <div>
            <h6 class="offcanvas-title fw-bold text-white mb-0" id="sidebarOffcanvasLabel">SMART HOSTEL</h6>
            <small class="text-white-50" style="font-size: 0.7rem;">${session.name} (${session.role})</small>
          </div>
        </div>
        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="offcanvas" aria-label="Close"></button>
      </div>
      <div class="offcanvas-body p-2">
        <!-- Mobile Portal Switcher -->
        <div class="btn-group btn-group-sm w-100 mb-3 shadow-xs" role="group" aria-label="Mobile Portal Switcher">
          <button type="button" class="btn ${isStudent ? 'btn-primary active fw-semibold' : 'btn-outline-secondary'} role-switch-btn" data-set-role="STUDENT" data-bs-dismiss="offcanvas">
            <i class="bi bi-mortarboard-fill me-1"></i>Student Portal
          </button>
          <button type="button" class="btn ${!isStudent ? 'btn-success active fw-semibold text-white' : 'btn-outline-secondary'} role-switch-btn" data-set-role="ADMIN" data-bs-dismiss="offcanvas">
            <i class="bi bi-shield-lock-fill me-1"></i>Admin Portal
          </button>
        </div>

        <div class="list-group list-group-flush gap-1">
          ${links
            .map((item) => {
              const isActive = currentRoute === item.route;
              return `
                <a href="#${item.route}" 
                   class="list-group-item list-group-item-action d-flex align-items-center justify-content-between rounded px-3 py-2 border-0 ${
                     isActive ? 'bg-primary text-white fw-semibold' : 'text-secondary'
                   } nav-link-route" 
                   data-route="${item.route}"
                   data-bs-dismiss="offcanvas">
                  <span class="d-flex align-items-center gap-2">
                    <i class="bi ${item.icon} ${isActive ? 'text-white' : 'text-primary'}"></i>
                    <span>${item.label}</span>
                  </span>
                  ${
                    item.badge
                      ? `<span class="badge ${isActive ? 'bg-light text-primary' : item.badgeClass}" style="font-size: 0.65rem;">${item.badge}</span>`
                      : ''
                  }
                  ${
                    item.count !== undefined && item.count > 0
                      ? `<span class="badge rounded-pill ${item.countClass || 'bg-secondary'}">${item.count}</span>`
                      : ''
                  }
                </a>
              `;
            })
            .join('')}
        </div>
      </div>
    </div>
  `;
}
