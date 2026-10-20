/**
 * Smart Hostel Management System - Smart Room Allocation
 * Important Unique Feature: Algorithmic heuristic matching engine
 */

import { dataService } from '../../services/dataService';
import { getRoomStatusColor, escapeHtml } from '../../utils/helpers';
import { Student, Room } from '../../types';

export function renderSmartAllocationView(selectedStudentId?: string): string {
  const students = dataService.getStudents();
  const hostels = dataService.getHostels();

  // Target student to allocate (either unallocated or user-selected)
  const defaultStudent = selectedStudentId
    ? students.find((s) => s.studentId === selectedStudentId) || students[0]
    : students.find((s) => !s.roomNumber) || students[2] || students[0];

  // Run Smart Recommendation Algorithm
  const recommendations = getSmartRoomRecommendations(defaultStudent);

  return `
    <div class="container-fluid p-3 p-md-4" id="smartAllocationContainer">
      <!-- Breadcrumb & Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><a href="#dashboard" class="nav-link-route" data-route="dashboard">Warden Home</a></li>
              <li class="breadcrumb-item active" aria-current="page">Smart Allocation</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <i class="bi bi-magic text-primary"></i> Smart Room & Bed Allocation Engine
          </h3>
          <p class="text-muted small mb-0">Automated multi-factor matching: branch affinity, academic semester, bed vacancy and floor preferences</p>
        </div>
      </div>

      <!-- Candidate Student Selection Card -->
      <div class="card border-0 shadow-sm bg-white mb-4">
        <div class="card-body p-3 p-md-4">
          <div class="row g-3 align-items-center">
            <div class="col-md-5">
              <label class="form-label small fw-bold text-muted mb-1"><i class="bi bi-person me-1"></i>Select Candidate Student to Allocate / Reallocate:</label>
              <select class="form-select form-select-sm" id="smartAllocStudentSelect">
                ${students
                  .map(
                    (s) => `
                  <option value="${s.studentId}" ${s.studentId === defaultStudent.studentId ? 'selected' : ''}>
                    ${s.name} (${s.studentId} • ${s.course.split(' ')[0]} • Room ${s.roomNumber || 'None'})
                  </option>
                `
                  )
                  .join('')}
              </select>
            </div>

            <!-- Candidate Profile Snippet -->
            <div class="col-md-7">
              <div class="p-3 bg-light rounded d-flex flex-wrap align-items-center justify-content-between gap-3">
                <div class="d-flex align-items-center gap-3">
                  <img src="${defaultStudent.photo}" alt="${defaultStudent.name}" class="rounded-circle border border-2 border-primary" style="width: 46px; height: 46px; object-fit: cover;">
                  <div>
                    <h6 class="fw-bold text-dark mb-0">${escapeHtml(defaultStudent.name)}</h6>
                    <small class="text-primary font-monospace">${defaultStudent.studentId} • ${defaultStudent.gender}</small>
                    <div class="text-muted small">${defaultStudent.course} (Sem ${defaultStudent.semester})</div>
                  </div>
                </div>
                <div class="text-end">
                  <span class="badge ${defaultStudent.roomNumber ? 'bg-info text-dark' : 'bg-warning text-dark'} mb-1">
                    ${defaultStudent.roomNumber ? `Current: Room ${defaultStudent.roomNumber}` : 'Unallocated Candidate'}
                  </span>
                  <div class="small text-muted font-monospace">Blood: ${defaultStudent.bloodGroup}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Smart Suggestions Section -->
      <div class="card border-0 shadow-sm bg-white mb-4">
        <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
          <div>
            <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-stars text-warning me-2"></i>Ranked Compatible Rooms & Available Beds</h6>
            <small class="text-muted">Calculated using 5-point affinity heuristic (Gender Block, Available Berth, Branch Peer, Floor, Capacity)</small>
          </div>
          <span class="badge bg-success bg-opacity-15 text-success border border-success px-2 py-1">
            ${recommendations.length} Rooms Evaluated
          </span>
        </div>
        <div class="card-body p-3 p-md-4">
          <div class="d-flex flex-column gap-3">
            ${
              recommendations.length === 0
                ? '<div class="p-4 text-center text-muted">No vacant beds currently available for this gender/block combination.</div>'
                : recommendations
                    .map((rec, index) => {
                      const room = rec.room;
                      const hostel = hostels.find((h) => h.id === room.hostelId);
                      const statusColor = getRoomStatusColor(room.status);

                      return `
                <div class="border rounded p-3 bg-white shadow-xs ${index === 0 ? 'border-2 border-success bg-success bg-opacity-5' : ''}">
                  <div class="row align-items-center g-3">
                    <!-- Left: Match Score & Room -->
                    <div class="col-md-3 text-center border-end">
                      <div class="badge ${
                        rec.score >= 85 ? 'bg-success' : rec.score >= 70 ? 'bg-primary' : 'bg-secondary'
                      } fs-6 px-3 py-1 mb-2">
                        ${rec.score}% MATCH
                      </div>
                      ${index === 0 ? '<span class="badge bg-warning text-dark d-block mx-auto mb-2" style="max-width: 140px;">⭐ RECOMMENDED</span>' : ''}
                      <h4 class="fw-bold text-dark mb-0 font-monospace">Room ${room.roomNumber}</h4>
                      <small class="text-muted">${hostel ? hostel.name.split('(')[0] : 'Hostel'} • Floor ${room.floor}</small>
                      <div class="mt-1"><span class="badge ${statusColor.badgeClass}">${room.status}</span></div>
                    </div>

                    <!-- Center: Room Specs & Positive Reasons -->
                    <div class="col-md-6">
                      <div class="d-flex align-items-center gap-2 mb-2">
                        <span class="badge bg-light text-dark border">${room.roomType}</span>
                        <span class="small text-muted font-monospace">${room.capacity - room.currentOccupancy} of ${room.capacity} beds vacant</span>
                        <span class="small text-muted">• ${room.wing}</span>
                      </div>

                      <!-- Match Reasons Checklist -->
                      <div class="d-flex flex-column gap-1">
                        ${rec.reasons
                          .map(
                            (r) => `
                          <div class="d-flex align-items-center gap-2 small text-dark">
                            <i class="bi bi-check-circle-fill text-success" style="font-size: 0.8rem;"></i>
                            <span>${escapeHtml(r)}</span>
                          </div>
                        `
                          )
                          .join('')}
                        ${
                          rec.warnings.length > 0
                            ? rec.warnings
                                .map(
                                  (w) => `
                              <div class="d-flex align-items-center gap-2 small text-secondary">
                                <i class="bi bi-dash-circle text-muted" style="font-size: 0.8rem;"></i>
                                <span>${escapeHtml(w)}</span>
                              </div>
                            `
                                )
                                .join('')
                            : ''
                        }
                      </div>

                      <!-- Existing Occupants in Room -->
                      <div class="mt-2 pt-2 border-top small text-muted">
                        Existing Roommates: <strong>${rec.occupants.length > 0 ? rec.occupants.map((o) => o.name).join(', ') : 'None (Completely vacant)'}</strong>
                      </div>
                    </div>

                    <!-- Right: Allocate Action Button -->
                    <div class="col-md-3 text-md-end">
                      <div class="mb-2">
                        <label class="form-label small fw-bold text-muted mb-1 d-block text-md-end">Choose Bed:</label>
                        <select class="form-select form-select-sm d-inline-block" id="bedSelect_${room.roomId}" style="max-width: 140px;">
                          ${rec.vacantBeds
                            .map(
                              (b) => `
                            <option value="${b.bedNumber}">Bed #${b.bedNumber} (Vacant)</option>
                          `
                            )
                            .join('')}
                        </select>
                      </div>

                      <button type="button" class="btn ${
                        index === 0 ? 'btn-success' : 'btn-primary'
                      } btn-sm fw-bold w-100 confirm-allocation-btn" 
                              data-student-id="${defaultStudent.studentId}" 
                              data-hostel-id="${room.hostelId}" 
                              data-room-number="${room.roomNumber}" 
                              data-room-id="${room.roomId}">
                        <i class="bi bi-check2-circle me-1"></i>Allocate Room ${room.roomNumber}
                      </button>
                    </div>
                  </div>
                </div>
              `;
                    })
                    .join('')
            }
          </div>
        </div>
      </div>
    </div>
  `;
}

// Algorithm to calculate room match scores
function getSmartRoomRecommendations(student: Student): {
  room: Room;
  score: number;
  reasons: string[];
  warnings: string[];
  vacantBeds: any[];
  occupants: Student[];
}[] {
  const targetHostelId = student.gender === 'Female' ? 'HOSTEL_GIRLS_B' : 'HOSTEL_BOYS_A';
  const rooms = dataService.getRooms(targetHostelId).filter((r) => r.status !== 'Maintenance' && r.status !== 'Fully Occupied');

  const results: any[] = [];

  rooms.forEach((room) => {
    const beds = dataService.getBeds(room.roomId);
    const vacantBeds = beds.filter((b) => !b.isOccupied);
    if (vacantBeds.length === 0) return;

    const occupants = dataService.getStudents().filter((s) => s.hostelId === room.hostelId && s.roomNumber === room.roomNumber);

    let score = 50;
    const reasons: string[] = [];
    const warnings: string[] = [];

    // Gender compliance
    reasons.push(`Correct gender-specific hostel block (${student.gender === 'Female' ? 'Kalpana Chawla' : 'Aryabhata'})`);
    score += 10;

    // Available beds
    reasons.push(`${vacantBeds.length} vacant bed berth(s) available in this room`);
    score += 10;

    // Branch matching with existing roommates
    const sameBranchMate = occupants.find((o) => o.course === student.course);
    if (sameBranchMate) {
      score += 15;
      reasons.push(`Same branch peer resident (${student.course.split(' ')[0]} - ${sameBranchMate.name})`);
    } else if (occupants.length === 0) {
      score += 10;
      reasons.push('Fresh room allocation (No current occupants)');
    } else {
      warnings.push(`Roommates are from different departments (${occupants.map((o) => o.course.split(' ')[0]).join(', ')})`);
    }

    // Semester matching
    const sameSemMate = occupants.find((o) => o.semester === student.semester);
    if (sameSemMate) {
      score += 10;
      reasons.push(`Same academic year cohort (Semester ${student.semester})`);
    }

    // Floor preference (preferred 1st or 2nd floor)
    if (room.floor === 2) {
      score += 5;
      reasons.push('Floor 2 matches student preference');
    }

    score = Math.min(96, Math.max(45, score));

    results.push({
      room,
      score,
      reasons,
      warnings,
      vacantBeds,
      occupants,
    });
  });

  return results.sort((a, b) => b.score - a.score);
}
