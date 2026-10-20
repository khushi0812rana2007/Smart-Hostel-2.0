/**
 * Smart Hostel Management System - Fees Management View (Student)
 */

import { authService } from '../../services/authService';
import { dataService } from '../../services/dataService';
import { formatCurrency, formatDate, getFeeStatusBadge, escapeHtml } from '../../utils/helpers';
import { openAppModal } from '../../components/modal';

export function renderStudentFeesView(): string {
  const session = authService.getCurrentSession();
  const student = dataService.getStudent(session.studentId || 'STU-1021');
  if (!student) {
    return '<div class="alert alert-danger m-4">Student profile not found.</div>';
  }

  const fees = dataService.getFeePayments(student.studentId);
  const totalAmount = fees.reduce((acc, f) => acc + f.amount, 0);
  const paidAmount = fees.filter((f) => f.status === 'PAID').reduce((acc, f) => acc + f.amount, 0);
  const pendingAmount = totalAmount - paidAmount;
  const overdueCount = fees.filter((f) => f.status === 'OVERDUE').length;

  const progressPercent = totalAmount > 0 ? Math.round((paidAmount / totalAmount) * 100) : 100;

  return `
    <div class="container-fluid p-3 p-md-4" id="studentFeesContainer">
      <!-- Breadcrumb & Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><a href="#dashboard" class="nav-link-route" data-route="dashboard">Home</a></li>
              <li class="breadcrumb-item active" aria-current="page">Hostel Fees</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <i class="bi bi-credit-card-fill text-primary"></i> Hostel Fee Ledger & Receipts
          </h3>
          <p class="text-muted small mb-0">Semester accommodation dues, dining mess bills and digital payment receipts</p>
        </div>
        ${
          pendingAmount > 0
            ? `
          <button class="btn btn-primary btn-sm fw-semibold pay-all-dues-btn" data-amount="${pendingAmount}">
            <i class="bi bi-wallet2 me-1"></i>Pay Outstanding Balance (${formatCurrency(pendingAmount)})
          </button>
        `
            : `
          <span class="badge bg-success bg-opacity-15 text-success border border-success p-2 px-3">
            <i class="bi bi-check-circle-fill me-1"></i>All Dues Fully Cleared
          </span>
        `
        }
      </div>

      <!-- Financial KPI Cards -->
      <div class="row g-3 mb-4">
        <div class="col-sm-6 col-xl-3">
          <div class="card border-0 shadow-sm bg-white p-3 h-100">
            <span class="text-muted small fw-bold">TOTAL SEMESTER BILLING</span>
            <h3 class="fw-bold text-dark mb-0 mt-1">${formatCurrency(totalAmount)}</h3>
            <small class="text-muted">Autumn Semester 2024</small>
          </div>
        </div>
        <div class="col-sm-6 col-xl-3">
          <div class="card border-0 shadow-sm bg-white p-3 h-100">
            <span class="text-muted small fw-bold">TOTAL PAID SO FAR</span>
            <h3 class="fw-bold text-success mb-0 mt-1">${formatCurrency(paidAmount)}</h3>
            <small class="text-muted">${progressPercent}% of total cleared</small>
          </div>
        </div>
        <div class="col-sm-6 col-xl-3">
          <div class="card border-0 shadow-sm bg-white p-3 h-100">
            <span class="text-muted small fw-bold">OUTSTANDING BALANCE</span>
            <h3 class="fw-bold ${pendingAmount > 0 ? 'text-danger' : 'text-muted'} mb-0 mt-1">${formatCurrency(pendingAmount)}</h3>
            <small class="text-muted">${overdueCount > 0 ? `${overdueCount} invoices past due` : 'No immediate penalties'}</small>
          </div>
        </div>
        <div class="col-sm-6 col-xl-3">
          <div class="card border-0 shadow-sm bg-white p-3 h-100">
            <span class="text-muted small fw-bold">CLEARANCE RATIO</span>
            <div class="d-flex align-items-center gap-2 mt-2">
              <div class="progress flex-grow-1" style="height: 10px;">
                <div class="progress-bar bg-success" role="progressbar" style="width: ${progressPercent}%;"></div>
              </div>
              <span class="fw-bold text-dark small">${progressPercent}%</span>
            </div>
            <small class="text-muted">Hostel No-Dues Clearance Ready</small>
          </div>
        </div>
      </div>

      <!-- Fee Invoices Table -->
      <div class="card border-0 shadow-sm bg-white mb-4">
        <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
          <div>
            <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-receipt text-primary me-2"></i>Invoice Breakdown & Ledger</h6>
            <small class="text-muted">Itemized breakdown for accommodation, meal subscription and maintenance</small>
          </div>
          <span class="badge bg-light text-dark border">${fees.length} Invoices</span>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th class="ps-3">Invoice / Fee Type</th>
                  <th>Semester</th>
                  <th>Amount</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Paid Date & Mode</th>
                  <th>Receipt Ref</th>
                  <th class="text-end pe-3">Action</th>
                </tr>
              </thead>
              <tbody>
                ${fees
                  .map((f) => {
                    const isPending = f.status === 'PENDING' || f.status === 'OVERDUE';
                    return `
                    <tr>
                      <td class="ps-3">
                        <div class="fw-bold text-dark">${f.feeType}</div>
                        <small class="text-muted font-monospace">${f.paymentId}</small>
                      </td>
                      <td><span class="badge bg-light text-dark border">${f.semester}</span></td>
                      <td class="fw-bold text-dark">${formatCurrency(f.amount)}</td>
                      <td>
                        <div class="small ${f.status === 'OVERDUE' ? 'text-danger fw-bold' : 'text-dark'}">${formatDate(f.dueDate)}</div>
                        ${f.status === 'OVERDUE' ? '<small class="badge bg-danger">Overdue</small>' : ''}
                      </td>
                      <td>${getFeeStatusBadge(f.status)}</td>
                      <td>
                        ${
                          f.paidDate
                            ? `
                          <div class="small text-dark">${formatDate(f.paidDate)}</div>
                          <small class="text-muted">${f.paymentMethod || 'Online UPI'}</small>
                        `
                            : '<span class="text-muted small">Not Paid Yet</span>'
                        }
                      </td>
                      <td>
                        ${
                          f.receiptNumber
                            ? `<span class="font-monospace small text-primary fw-bold">${f.receiptNumber}</span>`
                            : '<span class="text-muted small">—</span>'
                        }
                      </td>
                      <td class="text-end pe-3">
                        ${
                          isPending
                            ? `
                          <button class="btn btn-sm btn-primary pay-single-fee-btn" data-payment-id="${f.paymentId}" data-amount="${f.amount}" data-title="${f.feeType}">
                            <i class="bi bi-lightning-fill me-1"></i>Pay Now
                          </button>
                        `
                            : `
                          <button class="btn btn-sm btn-outline-secondary view-receipt-btn" data-payment-id="${f.paymentId}">
                            <i class="bi bi-printer me-1"></i>Receipt
                          </button>
                        `
                        }
                      </td>
                    </tr>
                  `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Campus Bank Details Box -->
      <div class="card border-0 shadow-sm bg-light">
        <div class="card-body p-3">
          <div class="row align-items-center g-3">
            <div class="col-md-8">
              <h6 class="fw-bold text-dark mb-1"><i class="bi bi-bank me-2 text-primary"></i>Official University Banking Channel</h6>
              <p class="small text-muted mb-0">
                Account Name: <strong>University Central Hostel Board</strong> • Bank: <strong>State Bank of India</strong> • A/C: <span class="font-monospace">309988112233</span> • IFSC: <span class="font-monospace">SBIN0001234</span>
              </p>
            </div>
            <div class="col-md-4 text-md-end">
              <span class="badge bg-white text-dark border p-2">
                <i class="bi bi-shield-check text-success me-1"></i>Official 256-Bit SSL Gateway
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Payment Modal Simulation
export function showPaymentModal(paymentId: string, amount?: number, title?: string): void {
  const fee = dataService.getFeePayments().find((f) => f.feeId === paymentId || f.paymentId === paymentId);
  const payAmount = amount !== undefined ? amount : (fee?.amount || 24000);
  const payTitle = title || fee?.feeType || fee?.description || 'Hostel Fee Installment';

  const modalBody = `
    <div>
      <div class="alert alert-primary py-2 px-3 small mb-3">
        <i class="bi bi-info-circle me-1"></i>You are completing payment for: <strong>${escapeHtml(payTitle)}</strong>
      </div>

      <div class="text-center my-3">
        <span class="text-muted small text-uppercase">Amount Payable</span>
        <h2 class="fw-bold text-dark mb-0">${formatCurrency(payAmount)}</h2>
      </div>

      <!-- Payment Method Selection Tabs -->
      <div class="mb-3">
        <label class="form-label small fw-bold text-muted mb-2">Select Payment Method</label>
        <div class="d-flex gap-2">
          <button type="button" class="btn btn-outline-primary btn-sm flex-grow-1 active payment-mode-tab" data-mode="UPI">
            <i class="bi bi-qr-code me-1"></i>UPI / QR
          </button>
          <button type="button" class="btn btn-outline-secondary btn-sm flex-grow-1 payment-mode-tab" data-mode="NETBANKING">
            <i class="bi bi-bank me-1"></i>Net Banking
          </button>
          <button type="button" class="btn btn-outline-secondary btn-sm flex-grow-1 payment-mode-tab" data-mode="CARD">
            <i class="bi bi-credit-card me-1"></i>Debit/Credit
          </button>
        </div>
      </div>

      <!-- UPI Flow -->
      <div id="upiPaymentFlow" class="p-3 border rounded bg-light text-center">
        <div class="small fw-semibold text-dark mb-2">Scan with GPay, PhonePe or Paytm</div>
        <div class="d-inline-block p-2 bg-white rounded border shadow-xs mb-2">
          <svg width="120" height="120" viewBox="0 0 100 100" class="img-fluid">
            <rect width="100" height="100" fill="#fff" />
            <rect x="10" y="10" width="25" height="25" fill="#111" />
            <rect x="15" y="15" width="15" height="15" fill="#fff" />
            <rect x="18" y="18" width="9" height="9" fill="#111" />
            <rect x="65" y="10" width="25" height="25" fill="#111" />
            <rect x="70" y="15" width="15" height="15" fill="#fff" />
            <rect x="73" y="18" width="9" height="9" fill="#111" />
            <rect x="10" y="65" width="25" height="25" fill="#111" />
            <rect x="15" y="70" width="15" height="15" fill="#fff" />
            <rect x="18" y="73" width="9" height="9" fill="#111" />
            <rect x="42" y="42" width="16" height="16" fill="#0d6efd" />
            <rect x="45" y="15" width="10" height="10" fill="#111" />
            <rect x="45" y="70" width="10" height="10" fill="#111" />
            <rect x="68" y="45" width="20" height="10" fill="#111" />
          </svg>
        </div>
        <div class="small text-muted font-monospace">UPI ID: hostelboard@campus.sbi</div>
      </div>
    </div>
  `;

  const footer = `
    <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Cancel</button>
    <button type="button" class="btn btn-success btn-sm confirm-payment-exec-btn" data-payment-id="${paymentId}">
      <i class="bi bi-shield-check me-1"></i>Authorize Payment (${formatCurrency(payAmount)})
    </button>
  `;

  openAppModal({
    title: '<i class="bi bi-shield-lock-fill text-primary"></i> Secure Hostel Fee Payment Portal',
    body: modalBody,
    footer,
    size: 'sm',
  });
}

// Receipt Modal
export function showReceiptModal(paymentId: string): void {
  const fee = dataService.getFeePayments().find((f) => f.paymentId === paymentId);
  if (!fee) return;

  const student = dataService.getStudent(fee.studentId);

  const modalBody = `
    <div class="p-3 border rounded bg-white text-dark" id="printableReceiptContent">
      <div class="text-center border-bottom pb-3 mb-3">
        <h5 class="fw-bold mb-1">SMART HOSTEL RESIDENTIAL SYSTEM</h5>
        <div class="small text-muted">CAMPUS HOSTEL BOARD • OFFICIAL FEE RECEIPT</div>
        <div class="badge bg-success mt-1">PAYMENT VERIFIED & SETTLED</div>
      </div>

      <div class="row g-2 small mb-3">
        <div class="col-6">
          <span class="text-muted d-block">Receipt Number:</span>
          <strong class="font-monospace text-dark">${fee.receiptNumber || 'REC-88401'}</strong>
        </div>
        <div class="col-6 text-end">
          <span class="text-muted d-block">Transaction Date:</span>
          <strong class="text-dark">${formatDate(fee.paidDate)}</strong>
        </div>
        <div class="col-6">
          <span class="text-muted d-block">Student Name:</span>
          <strong class="text-dark">${student ? escapeHtml(student.name) : 'Student'}</strong>
        </div>
        <div class="col-6 text-end">
          <span class="text-muted d-block">Student ID & Room:</span>
          <span class="font-monospace text-dark">${fee.studentId} (${student ? `Room ${student.roomNumber}` : ''})</span>
        </div>
      </div>

      <table class="table table-bordered table-sm small mb-3">
        <thead class="table-light">
          <tr>
            <th>Description</th>
            <th>Semester</th>
            <th class="text-end">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>${fee.feeType}</td>
            <td>${fee.semester || 'Semester 3'}</td>
            <td class="text-end fw-bold">${formatCurrency(fee.amount)}</td>
          </tr>
          <tr class="table-light">
            <td colspan="2" class="fw-bold">Total Paid</td>
            <td class="text-end fw-bold text-success">${formatCurrency(fee.amount)}</td>
          </tr>
        </tbody>
      </table>

      <div class="d-flex justify-content-between align-items-center small text-muted border-top pt-2">
        <span>Payment Method: ${fee.paymentMethod || 'Online UPI'}</span>
        <span class="font-monospace">STATUS: CLEARED</span>
      </div>
    </div>
  `;

  const footer = `
    <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Close</button>
    <button type="button" class="btn btn-outline-primary btn-sm" onclick="window.print()">
      <i class="bi bi-printer me-1"></i>Print Receipt
    </button>
  `;

  openAppModal({
    title: '<i class="bi bi-file-earmark-check-fill text-success"></i> Payment Receipt',
    body: modalBody,
    footer,
    size: 'lg',
  });
}

export const renderFeesView = renderStudentFeesView;
export const showPayFeeModal = showPaymentModal;
export const showFeeReceiptModal = showReceiptModal;
