/**
 * Smart Hostel Management System - Notices & Announcements (Student)
 */

import { dataService } from '../../services/dataService';
import { formatDate, escapeHtml } from '../../utils/helpers';
import { openAppModal } from '../../components/modal';

export function renderNoticesView(filterCategory: string = 'ALL', searchQuery: string = ''): string {
  let notices = dataService.getNotices();

  if (filterCategory !== 'ALL') {
    notices = notices.filter((n) => n.category.toUpperCase() === filterCategory.toUpperCase());
  }

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    notices = notices.filter((n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q));
  }

  const categories = ['ALL', 'Hostel', 'Academic', 'Mess', 'Maintenance', 'Events'];

  return `
    <div class="container-fluid p-3 p-md-4" id="noticesContainer">
      <!-- Breadcrumb & Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><a href="#dashboard" class="nav-link-route" data-route="dashboard">Home</a></li>
              <li class="breadcrumb-item active" aria-current="page">Notices & Circulars</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <i class="bi bi-broadcast text-primary"></i> Hostel Notice Board & Circulars
          </h3>
          <p class="text-muted small mb-0">Official notifications from Chief Warden, Dean of Student Affairs & Mess Committee</p>
        </div>
      </div>

      <!-- Filter & Search Card -->
      <div class="card border-0 shadow-sm bg-white mb-4">
        <div class="card-body p-3">
          <div class="row g-3 align-items-center justify-content-between">
            <div class="col-md-7">
              <div class="d-flex flex-wrap gap-1">
                ${categories
                  .map(
                    (cat) => `
                  <button type="button" class="btn btn-sm ${
                    cat.toUpperCase() === filterCategory.toUpperCase() ? 'btn-primary fw-bold' : 'btn-outline-secondary'
                  } notice-cat-filter-btn" data-category="${cat}">
                    ${cat}
                  </button>
                `
                  )
                  .join('')}
              </div>
            </div>
            <div class="col-md-5">
              <div class="input-group input-group-sm">
                <span class="input-group-text bg-light"><i class="bi bi-search"></i></span>
                <input type="text" class="form-control" id="noticeSearchInput" placeholder="Search notices by keyword..." value="${escapeHtml(searchQuery)}">
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Notices Cards Grid -->
      <div class="row g-3">
        ${
          notices.length === 0
            ? `
          <div class="col-12">
            <div class="card border-0 shadow-sm bg-white p-5 text-center">
              <i class="bi bi-bell-slash fs-1 text-muted mb-2"></i>
              <h5 class="fw-bold text-dark">No Notices Found</h5>
              <p class="text-muted small">No circulars matching your search criteria.</p>
            </div>
          </div>
        `
            : notices
                .map((not) => {
                  return `
            <div class="col-md-6 col-lg-4">
              <div class="card border-0 shadow-sm bg-white h-100 ${
                not.isImportant ? 'border-top border-3 border-danger' : ''
              }">
                <div class="card-body p-4 d-flex flex-column">
                  <div class="d-flex justify-content-between align-items-center mb-2">
                    <span class="badge ${
                      not.category === 'Hostel'
                        ? 'bg-primary'
                        : not.category === 'Mess'
                        ? 'bg-warning text-dark'
                        : not.category === 'Maintenance'
                        ? 'bg-danger'
                        : 'bg-info text-dark'
                    }">${not.category}</span>
                    <small class="text-muted"><i class="bi bi-clock me-1"></i>${formatDate(not.date)}</small>
                  </div>

                  ${not.isImportant ? '<span class="badge bg-danger mb-2 align-self-start"><i class="bi bi-pin-angle-fill me-1"></i>High Priority Circular</span>' : ''}

                  <h6 class="fw-bold text-dark mb-2">${escapeHtml(not.title)}</h6>
                  <p class="text-secondary small flex-grow-1 mb-3">${escapeHtml(not.content)}</p>

                  <div class="border-top pt-3 d-flex justify-content-between align-items-center mt-auto">
                    <small class="text-muted">By: <strong>${escapeHtml(not.author)}</strong></small>
                    <button type="button" class="btn btn-outline-primary btn-sm view-notice-modal-btn" data-notice-id="${not.id}">
                      Read Circular
                    </button>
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

export function showNoticeModal(noticeId: string): void {
  const notice = dataService.getNotices().find((n) => n.id === noticeId);
  if (!notice) return;

  const modalBody = `
    <div>
      <div class="d-flex justify-content-between align-items-center mb-3">
        <span class="badge bg-primary fs-6">${notice.category}</span>
        <small class="text-muted"><i class="bi bi-calendar3 me-1"></i>Published: ${formatDate(notice.date)}</small>
      </div>
      <h5 class="fw-bold text-dark mb-3">${escapeHtml(notice.title)}</h5>
      <div class="p-3 bg-light rounded border text-secondary mb-3" style="line-height: 1.6;">
        ${escapeHtml(notice.content)}
      </div>
      <div class="d-flex justify-content-between align-items-center small text-muted border-top pt-2">
        <span>Issued By: <strong>${escapeHtml(notice.author)}</strong></span>
        <span>Office of Residential Affairs</span>
      </div>
    </div>
  `;

  openAppModal({
    title: '<i class="bi bi-megaphone-fill text-primary"></i> Official Circular',
    body: modalBody,
    size: 'md',
  });
}
