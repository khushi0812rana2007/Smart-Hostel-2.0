/**
 * Smart Hostel Management System - Admin Fee Ledger & Offline Payments
 */

import { dataService } from '../../services/dataService';
import { formatCurrency, formatDate, escapeHtml, getPaymentStatusBadge } from '../../utils/helpers';
import { openAppModal } from '../../components/modal';

export function renderAdminFeesView(filterStatus: string = 'ALL'): string {
  let feeRecords = dataService.getFeePayments();

  if (filterStatus !== 'ALL') {
    feeRecords = feeRecords.filter((f) => f.status === filterStatus);
  }

  const allRecords = dataService.getFeePayments();
  const totalBilled = allRecords.reduce((acc, f) => acc + f.amount, 0);
  const totalCollected = allRecords.filter((f) => f.status === 'PAID').reduce((acc, f) => acc + f.amount, 0);
  const totalPending = allRecords.filter((f) => f.status === 'PENDING' || f.status === 'OVERDUE').reduce((acc, f) => acc + f.amount, 0);

  return `
    <div class="container-fluid p-3 p-md-4" id="adminFeesContainer">
      <!-- Breadcrumb & Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><a href="#dashboard" class="nav-link-route" data-route="dashboard">Warden Home</a></li>
              <li class="breadcrumb-item active" aria-current="page">Fee Ledger</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <i class="bi bi-cash-stack text-success"></i> Hostel Accounts & Fee Ledger
          </h3>
          <p class="text-muted small mb-0">Record offline cash/DD payments, track semester dues, and generate official university vouchers</p>
        </div>
        <button type="button" class="btn btn-success btn-sm fw-semibold" id="openCollectFeeModalBtn">
          <i class="bi bi-plus-circle me-1"></i>Collect Offline Fee Payment
        </button>
      </div>

      <!-- Financial Metrics Cards -->
      <div class="row g-3 mb-4">
        <div class="col-sm-6 col-xl-4">
          <div class="card border-0 shadow-sm bg-white p-3 h-100">
            <span class="text-muted small fw-bold">TOTAL BILLED (SEM 3)</span>
            <h3 class="fw-bold text-dark mb-0 mt-1">${formatCurrency(totalBilled)}</h3>
            <small class="text-muted">${allRecords.length} student ledgers</small>
          </div>
        </div>
        <div class="col-sm-6 col-xl-4">
          <div class="card border-0 shadow-sm bg-white p-3 h-100">
            <span class="text-muted small fw-bold">TOTAL COLLECTED</span>
            <h3 class="fw-bold text-success mb-0 mt-1">${formatCurrency(totalCollected)}</h3>
            <small class="text-muted">${Math.round((totalCollected / (totalBilled || 1)) * 100)}% recovery rate</small>
          </div>
        </div>
        <div class="col-sm-6 col-xl-4">
          <div class="card border-0 shadow-sm bg-white p-3 h-100">
            <span class="text-muted small fw-bold">PENDING / OVERDUE</span>
            <h3 class="fw-bold text-danger mb-0 mt-1">${formatCurrency(totalPending)}</h3>
            <small class="text-muted">${allRecords.filter((f) => f.status !== 'PAID').length} pending collections</small>
          </div>
        </div>
      </div>

      <!-- Filters Bar -->
      <div class="card border-0 shadow-sm bg-white mb-4">
        <div class="card-body p-2 px-3">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
            <div class="btn-group btn-group-sm" role="group" aria-label="Fee Filters">
              <button type="button" class="btn ${
                filterStatus === 'ALL' ? 'btn-primary' : 'btn-outline-secondary'
              } admin-fee-filter-btn" data-status="ALL">
                All Ledgers (${allRecords.length})
              </button>
              <button type="button" class="btn ${
                filterStatus === 'PAID' ? 'btn-success' : 'btn-outline-success'
              } admin-fee-filter-btn" data-status="PAID">
                Settled / Paid (${allRecords.filter((f) => f.status === 'PAID').length})
              </button>
              <button type="button" class="btn ${
                filterStatus === 'PENDING' ? 'btn-warning text-dark' : 'btn-outline-warning text-dark'
              } admin-fee-filter-btn" data-status="PENDING">
                Pending Due (${allRecords.filter((f) => f.status === 'PENDING').length})
              </button>
              <button type="button" class="btn ${
                filterStatus === 'OVERDUE' ? 'btn-danger' : 'btn-outline-danger'
              } admin-fee-filter-btn" data-status="OVERDUE">
                Overdue (${allRecords.filter((f) => f.status === 'OVERDUE').length})
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Fees Table -->
      <div class="card border-0 shadow-sm bg-white">
        <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
          <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-journal-check text-secondary me-2"></i>Resident Fee Accounts</h6>
          <span class="badge bg-light text-muted border">Accounts Department Sync</span>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th class="ps-3">Invoice ID</th>
                  <th>Student Info</th>
                  <th>Description</th>
                  <th>Amount</th>
                  <th>Due Date</th>
                  <th>Payment Date & Mode</th>
                  <th>Status</th>
                  <th class="text-end pe-3">Action</th>
                </tr>
              </thead>
              <tbody>
                ${
                  feeRecords.length === 0
                    ? '<tr><td colspan="8" class="text-center py-4 text-muted">No fee records found for this filter.</td></tr>'
                    : feeRecords
                        .map((f) => {
                          const student = dataService.getStudent(f.studentId);
                          return `
                    <tr>
                      <td class="ps-3 font-monospace fw-bold text-primary">${f.paymentId}</td>
                      <td>
                        <div class="fw-bold text-dark">${student ? escapeHtml(student.name) : 'Student'}</div>
                        <small class="text-muted font-monospace">${f.studentId}</small>
                      </td>
                      <td>
                        <div class="small fw-semibold text-dark">${escapeHtml(f.description)}</div>
                        <small class="text-muted">${f.semester}</small>
                      </td>
                      <td class="fw-bold text-dark font-monospace">${formatCurrency(f.amount)}</td>
                      <td><small class="text-muted">${formatDate(f.dueDate)}</small></td>
                      <td>
                        ${
                          f.paidDate
                            ? `<div class="small text-dark">${formatDate(f.paidDate)}</div><small class="text-muted">${f.paymentMethod || 'Online'}</small>`
                            : '<span class="text-muted small">—</span>'
                        }
                      </td>
                      <td>${getPaymentStatusBadge(f.status)}</td>
                      <td class="text-end pe-3">
                        <button type="button" class="btn btn-sm btn-outline-primary view-admin-fee-receipt-btn" data-payment-id="${f.paymentId}">
                          <i class="bi bi-receipt"></i> Voucher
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

// Modal to collect offline payment
export function showCollectFeeModal(): void {
  const pendingFees = dataService.getFeePayments().filter((f) => f.status !== 'PAID');
  const students = dataService.getStudents();

  const modalBody = `
    <form id="collectFeePaymentForm" novalidate>
      <div class="alert alert-danger d-none py-2 px-3 small" id="collectFeeAlert"></div>

      <div class="mb-3">
        <label class="form-label small fw-bold text-dark mb-1">Select Outstanding Fee Invoice *</label>
        <select class="form-select form-select-sm" id="collectPaymentId" required>
          ${
            pendingFees.length === 0
              ? '<option value="">No outstanding invoices available</option>'
              : pendingFees
                  .map((f) => {
                    const student = students.find((s) => s.studentId === f.studentId);
                    return `
                <option value="${f.paymentId}" data-amount="${f.amount}">
                  ${f.paymentId} - ${student?.name} (${f.studentId}) - ${f.description} [${formatCurrency(f.amount)}]
                </option>
              `;
                  })
                  .join('')
          }
        </select>
      </div>

      <div class="row g-3 mb-3">
        <div class="col-md-6">
          <label class="form-label small fw-bold text-dark mb-1">Payment Mode *</label>
          <select class="form-select form-select-sm" id="collectPaymentMethod" required>
            <option value="Cash at Accounts Desk">Cash at Accounts Desk</option>
            <option value="Demand Draft (DD)">Demand Draft (DD)</option>
            <option value="NEFT / RTGS Bank Transfer">NEFT / RTGS Bank Transfer</option>
            <option value="POS Card Swipe">POS Card Swipe</option>
          </select>
        </div>
        <div class="col-md-6">
          <label class="form-label small fw-bold text-dark mb-1">Bank / Receipt Reference No. *</label>
          <input type="text" class="form-control form-control-sm font-monospace" id="collectTransactionRef" placeholder="e.g. CASH-REC-2026-88" value="REC-${Date.now().toString().slice(-6)}" required>
        </div>
      </div>

      <div class="mb-3">
        <label class="form-label small fw-bold text-dark mb-1">Accounts Officer Verification Remarks</label>
        <input type="text" class="form-control form-control-sm" id="collectRemarks" placeholder="Received by Cashier, fee card stamped..." value="Physically verified and credited to hostel accounts ledger.">
      </div>
    </form>
  `;

  const footer = `
    <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Cancel</button>
    <button type="button" class="btn btn-success btn-sm fw-semibold" id="confirmCollectFeeBtn">
      <i class="bi bi-check2-circle me-1"></i>Record & Generate Official Receipt
    </button>
  `;

  openAppModal({
    title: '<i class="bi bi-cash-coin text-success"></i> Collect Offline Hostel Fee Payment',
    body: modalBody,
    footer,
    size: 'md',
  });
}
