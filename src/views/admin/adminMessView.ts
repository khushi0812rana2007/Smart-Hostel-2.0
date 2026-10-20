/**
 * Smart Hostel Management System - Admin Mess Management
 */

import { dataService } from '../../services/dataService';
import { formatDate, escapeHtml } from '../../utils/helpers';
import { openAppModal } from '../../components/modal';

export function renderAdminMessView(): string {
  const menu = dataService.getMessMenu();
  const feedback = dataService.getMessFeedback();
  const avgScore = feedback.length > 0 ? (feedback.reduce((a, b) => a + b.rating, 0) / feedback.length).toFixed(1) : '4.5';

  return `
    <div class="container-fluid p-3 p-md-4" id="adminMessContainer">
      <!-- Breadcrumb & Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><a href="#dashboard" class="nav-link-route" data-route="dashboard">Warden Home</a></li>
              <li class="breadcrumb-item active" aria-current="page">Mess Administration</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <i class="bi bi-cup-hot-fill text-warning"></i> Mess & Catering Operations
          </h3>
          <p class="text-muted small mb-0">Manage 7-day nutritional menu rotation, food quality inspections and student feedback ratings</p>
        </div>
        <div class="d-flex gap-2">
          <span class="badge bg-warning text-dark p-2 px-3 fw-bold">
            <i class="bi bi-star-fill me-1"></i>Mess Satisfaction: ${avgScore} / 5.0
          </span>
        </div>
      </div>

      <!-- Weekly Menu Table -->
      <div class="card border-0 shadow-sm bg-white mb-4">
        <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
          <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-calendar3 text-primary me-2"></i>Weekly 7-Day Meal Schedule</h6>
          <small class="text-muted">Click edit to update specific day menu</small>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th class="ps-3">Day</th>
                  <th>Breakfast (07:30 - 09:30 AM)</th>
                  <th>Lunch (12:30 - 02:30 PM)</th>
                  <th>Snacks (05:00 - 06:15 PM)</th>
                  <th>Dinner (07:30 - 09:45 PM)</th>
                  <th class="text-end pe-3">Action</th>
                </tr>
              </thead>
              <tbody>
                ${menu
                  .map(
                    (m) => `
                  <tr>
                    <td class="ps-3 fw-bold text-dark">${m.day}</td>
                    <td><small class="text-secondary">${escapeHtml(m.breakfast)}</small></td>
                    <td><small class="text-secondary">${escapeHtml(m.lunch)}</small></td>
                    <td><small class="text-secondary">${escapeHtml(m.snacks)}</small></td>
                    <td><small class="text-secondary">${escapeHtml(m.dinner)}</small></td>
                    <td class="text-end pe-3">
                      <button type="button" class="btn btn-outline-primary btn-sm edit-mess-day-btn" data-day="${m.day}">
                        <i class="bi bi-pencil"></i> Edit
                      </button>
                    </td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Student Reviews & Feedback Stream -->
      <div class="card border-0 shadow-sm bg-white">
        <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
          <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-chat-heart text-danger me-2"></i>Latest Resident Meal Reviews (${feedback.length})</h6>
          <span class="badge bg-light text-muted border">Diet Committee Queue</span>
        </div>
        <div class="card-body p-0">
          <div class="list-group list-group-flush">
            ${feedback
              .map(
                (f) => `
              <div class="list-group-item p-3">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <div>
                    <strong class="text-dark small">${escapeHtml(f.studentName)}</strong>
                    <span class="badge bg-light text-dark border ms-2">${f.meal}</span>
                  </div>
                  <div class="text-warning small">${'★'.repeat(f.rating)}${'☆'.repeat(5 - f.rating)} (${f.rating}/5)</div>
                </div>
                <p class="text-secondary small mb-1">${escapeHtml(f.comment)}</p>
                <small class="text-muted" style="font-size: 0.7rem;">Submitted on ${formatDate(f.date)}</small>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

// Modal to edit meal of a day
export function showEditMessModal(dayName: string): void {
  const current = dataService.getMessMenu().find((m) => m.day === dayName);
  if (!current) return;

  const modalBody = `
    <form id="editMessMenuForm" novalidate>
      <div class="mb-3">
        <label class="form-label small fw-bold text-dark mb-1">Breakfast Menu *</label>
        <input type="text" class="form-control form-control-sm" id="editBreakfast" value="${escapeHtml(current.breakfast)}" required>
      </div>
      <div class="mb-3">
        <label class="form-label small fw-bold text-dark mb-1">Lunch Menu *</label>
        <input type="text" class="form-control form-control-sm" id="editLunch" value="${escapeHtml(current.lunch)}" required>
      </div>
      <div class="mb-3">
        <label class="form-label small fw-bold text-dark mb-1">Evening Snacks *</label>
        <input type="text" class="form-control form-control-sm" id="editSnacks" value="${escapeHtml(current.snacks)}" required>
      </div>
      <div class="mb-3">
        <label class="form-label small fw-bold text-dark mb-1">Dinner Menu *</label>
        <input type="text" class="form-control form-control-sm" id="editDinner" value="${escapeHtml(current.dinner)}" required>
      </div>
    </form>
  `;

  const footer = `
    <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Cancel</button>
    <button type="button" class="btn btn-primary btn-sm fw-semibold save-mess-menu-btn" data-day="${dayName}">
      <i class="bi bi-check2 me-1"></i>Save ${dayName} Menu
    </button>
  `;

  openAppModal({
    title: `<i class="bi bi-cup-hot text-warning"></i> Edit Menu for ${dayName}`,
    body: modalBody,
    footer,
    size: 'md',
  });
}
