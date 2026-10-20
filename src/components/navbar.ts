/**
 * Smart Hostel Management System - Navbar Component
 */

import { authService } from '../services/authService';
import { dataService } from '../services/dataService';
import { escapeHtml } from '../utils/helpers';

export function renderNavbar(): string {
  const session = authService.getCurrentSession();
  const isStudent = session.role === 'STUDENT';
  const activities = dataService.getActivityLogs().slice(0, 5);

  return `
    <header class="navbar navbar-expand-lg navbar-dark bg-dark sticky-top shadow-sm py-2 px-3 border-bottom border-secondary border-opacity-25" id="mainNavbar">
      <div class="container-fluid px-0">
        <!-- Sidebar Toggle Mobile -->
        <button class="btn btn-outline-light d-lg-none me-2 p-1 px-2" type="button" data-bs-toggle="offcanvas" data-bs-target="#sidebarOffcanvas" aria-controls="sidebarOffcanvas" id="mobileSidebarToggle">
          <i class="bi bi-list fs-5"></i>
        </button>

        <!-- Brand -->
        <a class="navbar-brand d-flex align-items-center gap-2 me-lg-4" href="#dashboard" id="brandLogoBtn">
          <div class="bg-primary text-white rounded p-1 d-flex align-items-center justify-content-center" style="width: 34px; height: 34px;">
            <i class="bi bi-buildings-fill fs-5"></i>
          </div>
          <div>
            <span class="fw-bold tracking-tight text-white d-block lh-1">SMART HOSTEL</span>
            <small class="text-white-50 font-monospace" style="font-size: 0.68rem;">B.Tech Web Tech Live Project</small>
          </div>
        </a>

        <!-- Global Search Input (Desktop) -->
        <div class="d-none d-md-flex align-items-center ms-2 flex-grow-1 max-w-md" style="max-width: 320px;">
          <div class="input-group input-group-sm">
            <span class="input-group-text bg-dark border-secondary text-white-50"><i class="bi bi-search"></i></span>
            <input type="text" class="form-control bg-dark border-secondary text-white placeholder-secondary" id="globalQuickSearch" placeholder="Search room, student, notice..." style="color: #fff !important;">
          </div>
        </div>

        <!-- Right Side Nav Actions -->
        <div class="d-flex align-items-center gap-2 ms-auto">
          <!-- Viva Helper Button -->
          <button class="btn btn-sm btn-outline-info d-flex align-items-center gap-1 text-nowrap" id="openVivaModalBtn" title="View MySQL Schema & Viva Technical Highlights">
            <i class="bi bi-database-check"></i>
            <span class="d-none d-sm-inline">MySQL / Viva Guide</span>
          </button>

          <!-- 1-Click Role Switcher Pill -->
          <button class="btn btn-sm ${isStudent ? 'btn-warning text-dark' : 'btn-primary'} fw-semibold d-flex align-items-center gap-1 shadow-sm" id="roleToggleBtn" title="Switch between Student and Warden views">
            <i class="bi ${isStudent ? 'bi-mortarboard-fill' : 'bi-shield-lock-fill'}"></i>
            <span class="d-none d-sm-inline">${isStudent ? 'Role: Student' : 'Role: Warden'}</span>
            <span class="badge bg-dark bg-opacity-50 text-white ms-1" style="font-size: 0.65rem;">Switch</span>
          </button>

          <!-- Activity Notifications Dropdown -->
          <div class="dropdown">
            <button class="btn btn-outline-light btn-sm position-relative p-1 px-2" type="button" data-bs-toggle="dropdown" aria-expanded="false" id="notificationsDropdownBtn">
              <i class="bi bi-bell-fill"></i>
              <span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style="font-size: 0.6rem;">
                ${activities.length}
              </span>
            </button>
            <ul class="dropdown-menu dropdown-menu-end shadow-lg py-2 mt-2" style="width: 320px; max-height: 400px; overflow-y: auto;">
              <li class="dropdown-header d-flex justify-content-between align-items-center">
                <span class="fw-bold">Hostel Activity Stream</span>
                <span class="badge bg-primary">${activities.length} New</span>
              </li>
              <li><hr class="dropdown-divider"></li>
              ${
                activities.length === 0
                  ? '<li class="px-3 py-2 text-muted small">No recent activities.</li>'
                  : activities
                      .map(
                        (act) => `
                    <li class="px-3 py-2 border-bottom border-light">
                      <div class="d-flex gap-2 align-items-start">
                        <span class="badge ${act.badgeClass} mt-1 p-1"><i class="bi ${act.icon}"></i></span>
                        <div class="flex-grow-1">
                          <div class="fw-semibold small">${escapeHtml(act.title)}</div>
                          <div class="text-muted" style="font-size: 0.75rem;">${escapeHtml(act.description)}</div>
                          <div class="text-secondary" style="font-size: 0.65rem;">${act.timestamp}</div>
                        </div>
                      </div>
                    </li>
                  `
                      )
                      .join('')
              }
              <li class="text-center pt-2">
                <small class="text-primary cursor-pointer" id="clearLogsBtn">Simulated Real-time Events</small>
              </li>
            </ul>
          </div>

          <!-- User Profile Menu -->
          <div class="dropdown">
            <button class="btn btn-link text-white text-decoration-none p-0 dropdown-toggle d-flex align-items-center gap-2" type="button" data-bs-toggle="dropdown" aria-expanded="false" id="userMenuBtn">
              <img src="${session.avatar}" alt="${session.name}" class="rounded-circle border border-primary" style="width: 32px; height: 32px; object-fit: cover;">
              <div class="d-none d-xl-block text-start lh-1">
                <div class="small fw-semibold text-white">${escapeHtml(session.name)}</div>
                <small class="text-white-50" style="font-size: 0.68rem;">${escapeHtml(session.designation || session.role)}</small>
              </div>
            </button>
            <ul class="dropdown-menu dropdown-menu-end shadow-lg py-2">
              <li class="px-3 py-2 border-bottom">
                <div class="fw-bold">${escapeHtml(session.name)}</div>
                <small class="text-muted">${escapeHtml(session.email)}</small>
                <div class="mt-1"><span class="badge ${isStudent ? 'bg-info text-dark' : 'bg-success text-white'}">${session.role} PORTAL</span></div>
              </li>
              ${
                isStudent
                  ? `
                <li><a class="dropdown-item nav-link-route" href="#my-profile" data-route="my-profile"><i class="bi bi-person me-2"></i>My Profile</a></li>
                <li><a class="dropdown-item nav-link-route" href="#my-room" data-route="my-room"><i class="bi bi-door-closed me-2"></i>My Room Details</a></li>
                <li><a class="dropdown-item nav-link-route" href="#gate-pass" data-route="gate-pass"><i class="bi bi-qr-code me-2"></i>Digital Gate Pass</a></li>
              `
                  : `
                <li><a class="dropdown-item nav-link-route" href="#reports" data-route="reports"><i class="bi bi-file-earmark-bar-graph me-2"></i>Hostel Reports</a></li>
                <li><a class="dropdown-item nav-link-route" href="#smart-allocation" data-route="smart-allocation"><i class="bi bi-magic me-2"></i>Smart Allocation</a></li>
              `
              }
              <li><hr class="dropdown-divider"></li>
              <li>
                <button class="dropdown-item text-warning" id="resetDataNavBtn">
                  <i class="bi bi-arrow-counterclockwise me-2"></i>Reset Demo Seed Data
                </button>
              </li>
              <li>
                <button class="dropdown-item text-danger" id="switchUserQuickBtn">
                  <i class="bi bi-arrow-left-right me-2"></i>Switch to ${isStudent ? 'Warden / Admin' : 'Student (Rahul)'}
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </header>
  `;
}
