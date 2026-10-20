/**
 * Smart Hostel Management System - Student Management (Admin)
 */

import { dataService } from '../../services/dataService';
import { escapeHtml, formatDate } from '../../utils/helpers';
import { openAppModal } from '../../components/modal';
import { Student } from '../../types';

export function renderStudentsManagementView(filterHostel: string = 'ALL', searchQuery: string = ''): string {
  let students = dataService.getStudents();
  const hostels = dataService.getHostels();

  if (filterHostel !== 'ALL') {
    students = students.filter((s) => s.hostelId === filterHostel);
  }

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    students = students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        s.roomNumber.toLowerCase().includes(q) ||
        s.course.toLowerCase().includes(q)
    );
  }

  return `
    <div class="container-fluid p-3 p-md-4" id="studentsManagementContainer">
      <!-- Breadcrumb & Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><a href="#dashboard" class="nav-link-route" data-route="dashboard">Warden Home</a></li>
              <li class="breadcrumb-item active" aria-current="page">Student Directory</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <i class="bi bi-mortarboard-fill text-primary"></i> Student Directory & Residence Registry
          </h3>
          <p class="text-muted small mb-0">Master student records, room allocations, biometric status, and parent emergency contacts</p>
        </div>
        <div class="d-flex gap-2">
          <button type="button" class="btn btn-primary btn-sm fw-semibold" id="openAddStudentModalBtn">
            <i class="bi bi-person-plus-fill me-1"></i>Add New Student
          </button>
        </div>
      </div>

      <!-- Filter & Search Toolbar -->
      <div class="card border-0 shadow-sm bg-white mb-4">
        <div class="card-body p-3">
          <div class="row g-3 align-items-center justify-content-between">
            <div class="col-md-4">
              <div class="input-group input-group-sm">
                <span class="input-group-text bg-light"><i class="bi bi-search"></i></span>
                <input type="text" class="form-control" id="studentTableSearch" placeholder="Search name, ID, or room..." value="${escapeHtml(searchQuery)}">
              </div>
            </div>

            <div class="col-md-8 d-flex flex-wrap justify-content-md-end gap-2">
              <div class="btn-group btn-group-sm" role="group" aria-label="Hostel Block Filter">
                <button type="button" class="btn ${filterHostel === 'ALL' ? 'btn-primary' : 'btn-outline-secondary'} student-hostel-filter-btn" data-hostel="ALL">
                  All Hostels (${dataService.getStudents().length})
                </button>
                ${hostels
                  .map(
                    (h) => `
                  <button type="button" class="btn ${
                    filterHostel === h.id ? 'btn-primary' : 'btn-outline-secondary'
                  } student-hostel-filter-btn" data-hostel="${h.id}">
                    ${h.code}
                  </button>
                `
                  )
                  .join('')}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Students Master Table -->
      <div class="card border-0 shadow-sm bg-white">
        <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
          <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-table text-secondary me-2"></i>Resident Records (${students.length})</h6>
          <span class="badge bg-light text-dark border">MySQL Synced</span>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th class="ps-3">Student Name & ID</th>
                  <th>Branch & Sem</th>
                  <th>Hostel & Room</th>
                  <th>Bed</th>
                  <th>Student Contact</th>
                  <th>Parent / Emergency</th>
                  <th>Status</th>
                  <th class="text-end pe-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${
                  students.length === 0
                    ? '<tr><td colspan="8" class="text-center py-4 text-muted">No students matching criteria.</td></tr>'
                    : students
                        .map((s) => {
                          const h = hostels.find((hostel) => hostel.id === s.hostelId);
                          return `
                    <tr>
                      <td class="ps-3">
                        <div class="d-flex align-items-center gap-2">
                          <img src="${s.photo}" alt="${s.name}" class="rounded-circle border" style="width: 38px; height: 38px; object-fit: cover;">
                          <div>
                            <div class="fw-bold text-dark">${escapeHtml(s.name)}</div>
                            <small class="text-primary font-monospace">${s.studentId}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div class="small text-dark fw-semibold">${s.course.split(' ')[0]}</div>
                        <small class="text-muted">Semester ${s.semester}</small>
                      </td>
                      <td>
                        <span class="badge bg-light text-dark border">${h ? h.code : 'Hostel'}</span>
                        <span class="fw-bold text-dark ms-1">Room ${s.roomNumber || 'Unassigned'}</span>
                      </td>
                      <td>
                        <span class="badge bg-light text-dark border">#${s.bedNumber || '—'}</span>
                      </td>
                      <td>
                        <div class="small text-dark font-monospace">${s.phone}</div>
                        <small class="text-muted">${s.email}</small>
                      </td>
                      <td>
                        <div class="small text-dark">${escapeHtml(s.parentName)}</div>
                        <small class="text-muted font-monospace">${s.parentContact}</small>
                      </td>
                      <td>
                        <span class="badge ${s.status === 'ACTIVE' ? 'bg-success' : 'bg-secondary'}">${s.status}</span>
                      </td>
                      <td class="text-end pe-3">
                        <div class="btn-group btn-group-sm">
                          <button type="button" class="btn btn-outline-primary view-student-details-btn" data-student-id="${s.studentId}" title="View Details">
                            <i class="bi bi-eye"></i>
                          </button>
                          <button type="button" class="btn btn-outline-secondary edit-student-btn" data-student-id="${s.studentId}" title="Edit Student">
                            <i class="bi bi-pencil"></i>
                          </button>
                          ${
                            s.roomNumber
                              ? `
                            <button type="button" class="btn btn-outline-warning text-dark deallocate-student-btn" data-student-id="${s.studentId}" title="Deallocate Room">
                              <i class="bi bi-door-closed"></i>
                            </button>
                          `
                              : ''
                          }
                        </div>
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

// Add Student Modal
export function showAddStudentModal(): void {
  const hostels = dataService.getHostels();

  const modalBody = `
    <form id="addNewStudentForm" novalidate>
      <div class="alert alert-danger d-none py-2 px-3 small" id="addStudentAlert"></div>

      <div class="row g-3">
        <div class="col-md-6">
          <label class="form-label small fw-bold text-dark mb-1">Student Full Name *</label>
          <input type="text" class="form-control form-control-sm" id="newStudentName" placeholder="e.g. Siddharth Joshi" required>
        </div>

        <div class="col-md-6">
          <label class="form-label small fw-bold text-dark mb-1">Official Email Address *</label>
          <input type="email" class="form-control form-control-sm" id="newStudentEmail" placeholder="siddharth.j@campus.edu" required>
        </div>

        <div class="col-md-4">
          <label class="form-label small fw-bold text-dark mb-1">Mobile Phone *</label>
          <input type="tel" class="form-control form-control-sm" id="newStudentPhone" placeholder="+91 98765 11223" required>
        </div>

        <div class="col-md-4">
          <label class="form-label small fw-bold text-dark mb-1">Gender *</label>
          <select class="form-select form-select-sm" id="newStudentGender" required>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div class="col-md-4">
          <label class="form-label small fw-bold text-dark mb-1">Blood Group *</label>
          <select class="form-select form-select-sm" id="newStudentBloodGroup" required>
            <option value="B+">B+</option>
            <option value="O+">O+</option>
            <option value="A+">A+</option>
            <option value="AB+">AB+</option>
            <option value="O-">O-</option>
            <option value="A-">A-</option>
            <option value="B-">B-</option>
          </select>
        </div>

        <div class="col-md-6">
          <label class="form-label small fw-bold text-dark mb-1">Department / Course *</label>
          <select class="form-select form-select-sm" id="newStudentCourse" required>
            <option value="B.Tech Computer Science & Engineering">B.Tech Computer Science & Engineering</option>
            <option value="B.Tech Electronics & Communication">B.Tech Electronics & Communication</option>
            <option value="B.Tech Information Technology">B.Tech Information Technology</option>
            <option value="B.Tech Mechanical Engineering">B.Tech Mechanical Engineering</option>
          </select>
        </div>

        <div class="col-md-3">
          <label class="form-label small fw-bold text-dark mb-1">Semester *</label>
          <select class="form-select form-select-sm" id="newStudentSemester" required>
            <option value="1">Sem 1</option>
            <option value="2">Sem 2</option>
            <option value="3" selected>Sem 3</option>
            <option value="4">Sem 4</option>
            <option value="5">Sem 5</option>
          </select>
        </div>

        <div class="col-md-3">
          <label class="form-label small fw-bold text-dark mb-1">Target Hostel Block *</label>
          <select class="form-select form-select-sm" id="newStudentHostel" required>
            ${hostels.map((h) => `<option value="${h.id}">${h.name} (${h.type})</option>`).join('')}
          </select>
        </div>

        <div class="col-md-6">
          <label class="form-label small fw-bold text-dark mb-1">Parent / Guardian Name *</label>
          <input type="text" class="form-control form-control-sm" id="newStudentParentName" placeholder="e.g. Ramesh Joshi" required>
        </div>

        <div class="col-md-6">
          <label class="form-label small fw-bold text-dark mb-1">Parent Contact Number *</label>
          <input type="tel" class="form-control form-control-sm" id="newStudentParentContact" placeholder="+91 94140 12345" required>
        </div>

        <div class="col-12">
          <label class="form-label small fw-bold text-dark mb-1">Permanent Home Address *</label>
          <textarea class="form-control form-control-sm" id="newStudentAddress" rows="2" placeholder="Street, City, State, PIN code" required></textarea>
        </div>
      </div>
    </form>
  `;

  const footer = `
    <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Cancel</button>
    <button type="button" class="btn btn-primary btn-sm fw-semibold" id="submitAddStudentFormBtn">
      <i class="bi bi-person-check-fill me-1"></i>Register & Enroll Student
    </button>
  `;

  openAppModal({
    title: '<i class="bi bi-person-plus-fill text-primary"></i> Enroll New Resident Student',
    body: modalBody,
    footer,
    size: 'lg',
  });
}
