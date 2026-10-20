/**
 * Smart Hostel Management System - Roommate Compatibility Quiz View
 * Unique feature: Algorithmic habit-matching analyzer
 */

import { authService } from '../../services/authService';
import { dataService } from '../../services/dataService';
import { calculateRoommateCompatibility, escapeHtml } from '../../utils/helpers';

export function renderRoommateCompatibilityView(targetStudentId?: string): string {
  const session = authService.getCurrentSession();
  const currentStudent = dataService.getStudent(session.studentId || 'STU-1021');
  const allStudents = dataService.getStudents().filter((s) => s.studentId !== currentStudent?.studentId);

  const selectedTargetId = targetStudentId || (allStudents[0]?.studentId || '');
  const targetStudent = dataService.getStudent(selectedTargetId);

  // Default current student preferences
  const p1 = {
    sleepSchedule: 'Night Owl (1 AM+)',
    studyHabit: 'Quiet / Late Night',
    cleanliness: 'Moderate & Organized',
    noiseTolerance: 'Moderate',
    socialPreference: 'Friendly & Casual',
    diet: 'Vegetarian',
  };

  // Target student preferences
  const p2 = {
    sleepSchedule: targetStudent?.studentId === 'STU-1022' ? 'Night Owl (1 AM+)' : 'Early Riser (6 AM)',
    studyHabit: targetStudent?.studentId === 'STU-1022' ? 'Quiet / Late Night' : 'Group Study / Background Lo-fi',
    cleanliness: 'Moderate & Organized',
    noiseTolerance: 'Moderate',
    socialPreference: 'Friendly & Casual',
    diet: 'Non-Vegetarian',
  };

  const matchResult = calculateRoommateCompatibility(p1, p2);

  return `
    <div class="container-fluid p-3 p-md-4" id="compatibilityContainer">
      <!-- Breadcrumb & Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><a href="#dashboard" class="nav-link-route" data-route="dashboard">Home</a></li>
              <li class="breadcrumb-item active" aria-current="page">Roommate Compatibility</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <i class="bi bi-heart-pulse-fill text-danger"></i> Smart Roommate Compatibility Quiz
          </h3>
          <p class="text-muted small mb-0">Algorithmic lifestyle alignment: sleep rhythm, study environment, and hygiene compatibility</p>
        </div>
      </div>

      <!-- Comparison Selector Card -->
      <div class="card border-0 shadow-sm bg-white mb-4">
        <div class="card-body p-3">
          <div class="row align-items-center g-3">
            <div class="col-md-6">
              <div class="d-flex align-items-center gap-3">
                <img src="${currentStudent?.photo}" alt="${currentStudent?.name}" class="rounded-circle border border-2 border-primary" style="width: 48px; height: 48px; object-fit: cover;">
                <div>
                  <span class="badge bg-primary mb-1">Your Profile</span>
                  <div class="fw-bold text-dark">${escapeHtml(currentStudent?.name || 'Rahul Sharma')}</div>
                  <small class="text-muted">${currentStudent?.course} • Room ${currentStudent?.roomNumber}</small>
                </div>
              </div>
            </div>
            <div class="col-md-6">
              <label class="form-label small fw-bold text-muted mb-1">Compare Compatibility With Resident:</label>
              <select class="form-select form-select-sm" id="compareTargetSelect">
                ${allStudents
                  .map(
                    (s) => `
                  <option value="${s.studentId}" ${s.studentId === selectedTargetId ? 'selected' : ''}>
                    ${s.name} (${s.studentId} • Room ${s.roomNumber || 'Unallocated'})
                  </option>
                `
                  )
                  .join('')}
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Match Score Hero Banner -->
      <div class="card border-0 shadow-sm bg-white mb-4 overflow-hidden">
        <div class="card-body p-4 text-center bg-gradient">
          <div class="d-inline-flex flex-column align-items-center">
            <div class="position-relative d-flex align-items-center justify-content-center mb-3">
              <div class="rounded-circle border border-4 ${
                matchResult.score >= 80 ? 'border-success' : matchResult.score >= 60 ? 'border-primary' : 'border-warning'
              } p-4 bg-light shadow-sm" style="width: 130px; height: 130px;">
                <div class="d-flex flex-column align-items-center justify-content-center h-100">
                  <span class="fs-1 fw-bold ${matchResult.score >= 80 ? 'text-success' : matchResult.score >= 60 ? 'text-primary' : 'text-warning'} font-monospace lh-1">
                    ${matchResult.score}%
                  </span>
                  <small class="text-muted fw-bold" style="font-size: 0.65rem;">MATCH</small>
                </div>
              </div>
            </div>
            <h4 class="fw-bold text-dark mb-1">
              ${
                matchResult.score >= 85
                  ? 'Outstanding Compatibility! Ideal Roommates.'
                  : matchResult.score >= 70
                  ? 'Great Lifestyle Alignment!'
                  : 'Moderate Compatibility — Manageable with mutual ground rules.'
              }
            </h4>
            <p class="text-muted small mx-auto" style="max-width: 540px;">
              Comparison between <strong>${currentStudent?.name}</strong> and <strong>${targetStudent?.name}</strong> evaluates 6 core dimensions: circadian sleep rhythm, nocturnal study habits, cleanliness, and sensory noise tolerance.
            </p>
          </div>
        </div>
      </div>

      <!-- Detailed Breakdown Cards -->
      <div class="row g-4">
        <!-- Positive Harmonious Attributes -->
        <div class="col-md-6">
          <div class="card border-0 shadow-sm bg-white h-100">
            <div class="card-header bg-white border-bottom py-3">
              <h6 class="fw-bold mb-0 text-success"><i class="bi bi-check-circle-fill me-2"></i>Harmonious Match Highlights</h6>
            </div>
            <div class="card-body p-3">
              <ul class="list-group list-group-flush">
                ${matchResult.reasons
                  .map(
                    (r) => `
                  <li class="list-group-item px-0 py-2 d-flex align-items-center gap-2">
                    <i class="bi bi-check2 text-success fs-5"></i>
                    <span class="text-dark small fw-semibold">${escapeHtml(r)}</span>
                  </li>
                `
                  )
                  .join('')}
              </ul>
            </div>
          </div>
        </div>

        <!-- Areas of Consideration -->
        <div class="col-md-6">
          <div class="card border-0 shadow-sm bg-white h-100">
            <div class="card-header bg-white border-bottom py-3">
              <h6 class="fw-bold mb-0 text-warning text-dark"><i class="bi bi-exclamation-triangle-fill text-warning me-2"></i>Points of Consideration</h6>
            </div>
            <div class="card-body p-3">
              ${
                matchResult.warnings.length === 0
                  ? '<div class="p-3 text-center text-muted small">No significant lifestyle friction points detected!</div>'
                  : `
                <ul class="list-group list-group-flush">
                  ${matchResult.warnings
                    .map(
                      (w) => `
                    <li class="list-group-item px-0 py-2 d-flex align-items-center gap-2">
                      <i class="bi bi-info-circle text-warning fs-5"></i>
                      <span class="text-secondary small">${escapeHtml(w)}</span>
                    </li>
                  `
                    )
                    .join('')}
                </ul>
              `
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
