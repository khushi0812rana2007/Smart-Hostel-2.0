/**
 * Smart Hostel Management System - Admin Notices Management
 */

import { dataService } from '../../services/dataService';
import { formatDate, escapeHtml } from '../../utils/helpers';
import { openAppModal } from '../../components/modal';

export function renderAdminNoticesView(): string {
  const notices = dataService.getNotices();

  return `
    <div class="container-fluid p-3 p-md-4" id="adminNoticesContainer">
      <!-- Breadcrumb & Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><a href="#dashboard" class="nav-link-route" data-route="dashboard">Warden Home</a></li>
              <li class="breadcrumb-item active" aria-current="page">Circulars & Notices</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <i class="bi bi-broadcast text-primary"></i> Hostel Notice Board & Circular Dispatch
          </h3>
          <p class="text-muted small mb-0">Publish official circulars, curfew updates, and emergency maintenance bulletins to residents</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm fw-semibold" id="openPublishNoticeModalBtn">
          <i class="bi bi-megaphone me-1"></i>Publish New Notice
        </button>
      </div>

      <!-- Notices Table -->
      <div class="card border-0 shadow-sm bg-white">
        <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
          <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-file-earmark-text text-secondary me-2"></i>Published Circulars (${notices.length})</h6>
          <span class="badge bg-light text-muted border">Live Broadcast</span>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th class="ps-3">Notice Title</th>
                  <th>Category</th>
                  <th>Published Date</th>
                  <th>Author</th>
                  <th>Priority</th>
                  <th class="text-end pe-3">Action</th>
                </tr>
              </thead>
              <tbody>
                ${
                  notices.length === 0
                    ? '<tr><td colspan="6" class="text-center py-4 text-muted">No notices published yet.</td></tr>'
                    : notices
                        .map((n) => {
                          return `
                    <tr>
                      <td class="ps-3">
                        <div class="fw-bold text-dark">${escapeHtml(n.title)}</div>
                        <small class="text-secondary text-truncate d-block" style="max-width: 320px;">${escapeHtml(n.content)}</small>
                      </td>
                      <td><span class="badge bg-light text-dark border">${n.category}</span></td>
                      <td><small class="text-muted">${formatDate(n.date)}</small></td>
                      <td><small class="text-dark fw-semibold">${escapeHtml(n.author)}</small></td>
                      <td>
                        ${
                          n.isImportant
                            ? '<span class="badge bg-danger"><i class="bi bi-pin-angle-fill me-1"></i>High Priority</span>'
                            : '<span class="badge bg-secondary">Standard</span>'
                        }
                      </td>
                      <td class="text-end pe-3">
                        <button type="button" class="btn btn-sm btn-outline-danger delete-notice-btn" data-notice-id="${n.id}">
                          <i class="bi bi-trash"></i>
                        </button>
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

// Publish Notice Modal
export function showPublishNoticeModal(): void {
  const modalBody = `
    <form id="publishNoticeForm" novalidate>
      <div class="alert alert-danger d-none py-2 px-3 small" id="publishNoticeAlert"></div>

      <div class="mb-3">
        <label class="form-label small fw-bold text-dark mb-1">Notice Title / Subject *</label>
        <input type="text" class="form-control form-control-sm" id="noticeTitleInput" placeholder="e.g. Mandatory Hostel Floor Meeting this Friday" required>
      </div>

      <div class="row g-3 mb-3">
        <div class="col-md-6">
          <label class="form-label small fw-bold text-dark mb-1">Category *</label>
          <select class="form-select form-select-sm" id="noticeCategorySelect" required>
            <option value="Hostel">Hostel Affairs</option>
            <option value="Mess">Mess & Dining</option>
            <option value="Maintenance">Maintenance & Power</option>
            <option value="Academic">Academic & Exams</option>
            <option value="Events">Campus Events</option>
          </select>
        </div>
        <div class="col-md-6">
          <label class="form-label small fw-bold text-dark mb-1">Issuing Authority *</label>
          <input type="text" class="form-control form-control-sm" id="noticeAuthorInput" value="Dr. K. Ramanathan (Chief Warden)" required>
        </div>
      </div>

      <div class="form-check form-switch mb-3">
        <input class="form-check-input" type="checkbox" id="noticeIsImportantInput">
        <label class="form-check-label small fw-bold text-danger" for="noticeIsImportantInput">
          Mark as High Priority Bulletin (Pinned to top of resident dashboards)
        </label>
      </div>

      <div class="mb-3">
        <label class="form-label small fw-bold text-dark mb-1">Notice Content / Instructions *</label>
        <textarea class="form-control form-control-sm" id="noticeContentInput" rows="4" placeholder="Detailed notification, timings, room numbers, instructions for students..." required></textarea>
      </div>
    </form>
  `;

  const footer = `
    <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Cancel</button>
    <button type="button" class="btn btn-primary btn-sm fw-semibold" id="confirmPublishNoticeBtn">
      <i class="bi bi-broadcast me-1"></i>Publish Notice to Students
    </button>
  `;

  openAppModal({
    title: '<i class="bi bi-megaphone-fill text-primary"></i> Broadcast Official Notice',
    body: modalBody,
    footer,
    size: 'md',
  });
}
