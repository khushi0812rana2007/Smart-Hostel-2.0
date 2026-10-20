/**
 * Smart Hostel Management System - Utility Helpers
 */

import { RoomStatus, ComplaintStatus, ComplaintPriority, LeaveStatus, FeeStatus } from '../types';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr?: string): string {
  if (!dateStr) return 'N/A';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export function escapeHtml(str?: string | null): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Room Color and Status Mappings
// GREEN = Available, BLUE = Partially Occupied, RED = Fully Occupied, YELLOW = Maintenance, GRAY = Not Available
export function getRoomStatusColor(status: RoomStatus): {
  bgClass: string;
  badgeClass: string;
  borderClass: string;
  hex: string;
  label: string;
} {
  switch (status) {
    case 'Available':
      return {
        bgClass: 'bg-success bg-opacity-10 text-success',
        badgeClass: 'bg-success text-white',
        borderClass: 'border-success',
        hex: '#198754',
        label: 'Available (Vacant)',
      };
    case 'Partially Occupied':
      return {
        bgClass: 'bg-primary bg-opacity-10 text-primary',
        badgeClass: 'bg-primary text-white',
        borderClass: 'border-primary',
        hex: '#0d6efd',
        label: 'Partially Occupied',
      };
    case 'Fully Occupied':
      return {
        bgClass: 'bg-danger bg-opacity-10 text-danger',
        badgeClass: 'bg-danger text-white',
        borderClass: 'border-danger',
        hex: '#dc3545',
        label: 'Fully Occupied',
      };
    case 'Maintenance':
      return {
        bgClass: 'bg-warning bg-opacity-15 text-dark',
        badgeClass: 'bg-warning text-dark',
        borderClass: 'border-warning',
        hex: '#ffc107',
        label: 'Under Maintenance',
      };
    case 'Not Available':
    default:
      return {
        bgClass: 'bg-secondary bg-opacity-10 text-secondary',
        badgeClass: 'bg-secondary text-white',
        borderClass: 'border-secondary',
        hex: '#6c757d',
        label: 'Not Available',
      };
  }
}

export function getComplaintStatusBadge(status: ComplaintStatus): string {
  switch (status) {
    case 'SUBMITTED':
      return '<span class="badge bg-secondary">Submitted</span>';
    case 'UNDER REVIEW':
      return '<span class="badge bg-info text-dark">Under Review</span>';
    case 'ASSIGNED':
      return '<span class="badge bg-primary">Assigned</span>';
    case 'IN PROGRESS':
      return '<span class="badge bg-warning text-dark">In Progress</span>';
    case 'RESOLVED':
      return '<span class="badge bg-success">Resolved</span>';
    case 'CLOSED':
      return '<span class="badge bg-dark">Closed</span>';
    default:
      return `<span class="badge bg-secondary">${status}</span>`;
  }
}

export function getPriorityBadge(priority: ComplaintPriority): string {
  switch (priority) {
    case 'Urgent':
      return '<span class="badge bg-danger text-white"><i class="bi bi-fire me-1"></i>Urgent</span>';
    case 'High':
      return '<span class="badge bg-warning text-dark"><i class="bi bi-exclamation-triangle me-1"></i>High</span>';
    case 'Medium':
      return '<span class="badge bg-primary text-white">Medium</span>';
    case 'Low':
    default:
      return '<span class="badge bg-light text-dark border">Low</span>';
  }
}

export function getLeaveStatusBadge(status: LeaveStatus): string {
  switch (status) {
    case 'APPROVED':
      return '<span class="badge bg-success text-white"><i class="bi bi-check-circle me-1"></i>Approved</span>';
    case 'REJECTED':
      return '<span class="badge bg-danger text-white"><i class="bi bi-x-circle me-1"></i>Rejected</span>';
    case 'PENDING':
    default:
      return '<span class="badge bg-warning text-dark"><i class="bi bi-clock me-1"></i>Pending</span>';
  }
}

export function getFeeStatusBadge(status: FeeStatus): string {
  switch (status) {
    case 'PAID':
      return '<span class="badge bg-success text-white"><i class="bi bi-check2 me-1"></i>Paid</span>';
    case 'OVERDUE':
      return '<span class="badge bg-danger text-white"><i class="bi bi-exclamation-octagon me-1"></i>Overdue</span>';
    case 'PENDING':
    default:
      return '<span class="badge bg-warning text-dark"><i class="bi bi-hourglass-split me-1"></i>Pending</span>';
  }
}

export const getPaymentStatusBadge = getFeeStatusBadge;

export function getGatePassStatusBadge(status: string): string {
  switch (status) {
    case 'ACTIVE':
    case 'ISSUED':
      return '<span class="badge bg-success text-white"><i class="bi bi-shield-check me-1"></i>Active</span>';
    case 'USED':
      return '<span class="badge bg-primary text-white"><i class="bi bi-arrow-right-circle me-1"></i>Departed (Used)</span>';
    case 'RETURNED':
      return '<span class="badge bg-info text-dark"><i class="bi bi-arrow-left-circle me-1"></i>Returned</span>';
    case 'EXPIRED':
    default:
      return '<span class="badge bg-secondary text-white"><i class="bi bi-clock-history me-1"></i>Expired</span>';
  }
}

// Toast Notification Trigger
export function showToast(message: string, type: 'success' | 'danger' | 'warning' | 'info' = 'success', title?: string): void {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toastId = `toast-${Date.now()}`;
  const icon =
    type === 'success'
      ? 'bi-check-circle-fill text-success'
      : type === 'danger'
      ? 'bi-x-circle-fill text-danger'
      : type === 'warning'
      ? 'bi-exclamation-triangle-fill text-warning'
      : 'bi-info-circle-fill text-info';

  const defaultTitle =
    type === 'success' ? 'Action Completed' : type === 'danger' ? 'Error' : type === 'warning' ? 'Notice' : 'Information';

  const toastHtml = `
    <div id="${toastId}" class="toast align-items-center shadow-lg border-0 mb-2" role="alert" aria-live="assertive" aria-atomic="true">
      <div class="toast-header bg-white">
        <i class="bi ${icon} me-2 fs-5"></i>
        <strong class="me-auto">${title || defaultTitle}</strong>
        <small class="text-muted">Just now</small>
        <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
      <div class="toast-body bg-white border-top">
        ${message}
      </div>
    </div>
  `;

  container.insertAdjacentHTML('beforeend', toastHtml);
  const el = document.getElementById(toastId);
  if (el) {
    // @ts-ignore
    if (window.bootstrap && window.bootstrap.Toast) {
      // @ts-ignore
      const toastInstance = new window.bootstrap.Toast(el, { delay: 4000 });
      toastInstance.show();
      el.addEventListener('hidden.bs.toast', () => el.remove());
    } else {
      setTimeout(() => el.remove(), 4000);
    }
  }
}

// Roommate Compatibility Match Algorithm
export function calculateRoommateCompatibility(
  p1: { sleepSchedule: string; studyHabit: string; cleanliness: string; noiseTolerance: string; socialPreference: string; diet: string },
  p2: { sleepSchedule: string; studyHabit: string; cleanliness: string; noiseTolerance: string; socialPreference: string; diet: string }
): { score: number; reasons: string[]; warnings: string[] } {
  let score = 40; // baseline
  const reasons: string[] = [];
  const warnings: string[] = [];

  if (p1.sleepSchedule === p2.sleepSchedule) {
    score += 15;
    reasons.push('Matching sleep schedules (' + p1.sleepSchedule + ')');
  } else {
    warnings.push('Different sleeping hours (' + p1.sleepSchedule + ' vs ' + p2.sleepSchedule + ')');
  }

  if (p1.studyHabit === p2.studyHabit || p1.studyHabit === 'Flexible' || p2.studyHabit === 'Flexible') {
    score += 12;
    reasons.push('Harmonious study preferences');
  } else {
    warnings.push('Different study environment needs');
  }

  if (p1.cleanliness === p2.cleanliness) {
    score += 15;
    reasons.push('Identical cleanliness expectations (' + p1.cleanliness + ')');
  } else if (p1.cleanliness.includes('Moderate') || p2.cleanliness.includes('Moderate')) {
    score += 8;
    reasons.push('Compatible cleanliness standards');
  } else {
    warnings.push('Potential hygiene standard difference');
  }

  if (p1.noiseTolerance === p2.noiseTolerance) {
    score += 10;
    reasons.push('Aligned room noise tolerance level');
  }

  if (p1.socialPreference === p2.socialPreference) {
    score += 8;
    reasons.push('Similar social and visitor comfort levels');
  }

  if (p1.diet === p2.diet || p1.diet === 'Any' || p2.diet === 'Any') {
    score += 10;
    reasons.push('Compatible dining habits (' + p1.diet + ')');
  }

  score = Math.min(98, Math.max(35, score));
  return { score, reasons, warnings };
}

// Realistic SVG QR Code Representation for Gate Pass
export function generateSvgQrCode(data: string, size: number = 180): string {
  // Generate deterministic grid pattern based on hash of string
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    hash = (hash << 5) - hash + data.charCodeAt(i);
    hash |= 0;
  }

  const matrixSize = 25;
  const cellSize = size / matrixSize;
  let rects = '';

  // Corner finder markers
  const drawCorner = (startX: number, startY: number) => {
    // 7x7 outer box
    rects += `<rect x="${startX * cellSize}" y="${startY * cellSize}" width="${7 * cellSize}" height="${7 * cellSize}" fill="#111827" />`;
    rects += `<rect x="${(startX + 1) * cellSize}" y="${(startY + 1) * cellSize}" width="${5 * cellSize}" height="${5 * cellSize}" fill="#ffffff" />`;
    rects += `<rect x="${(startX + 2) * cellSize}" y="${(startY + 2) * cellSize}" width="${3 * cellSize}" height="${3 * cellSize}" fill="#111827" />`;
  };

  drawCorner(1, 1);
  drawCorner(matrixSize - 8, 1);
  drawCorner(1, matrixSize - 8);

  // Interior data pseudo-pattern
  let seed = Math.abs(hash);
  for (let r = 0; r < matrixSize; r++) {
    for (let c = 0; c < matrixSize; c++) {
      // Skip corners
      if (
        (r < 9 && c < 9) ||
        (r < 9 && c >= matrixSize - 9) ||
        (r >= matrixSize - 9 && c < 9)
      ) {
        continue;
      }
      seed = (seed * 9301 + 49297) % 233280;
      const isFilled = seed % 3 === 0 || (r + c) % 4 === 0;
      if (isFilled) {
        rects += `<rect x="${c * cellSize}" y="${r * cellSize}" width="${cellSize - 0.2}" height="${cellSize - 0.2}" fill="#1e293b" />`;
      }
    }
  }

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg" class="img-fluid border p-2 bg-white rounded shadow-sm">
      <rect width="${size}" height="${size}" fill="#ffffff" />
      ${rects}
    </svg>
  `;
}
