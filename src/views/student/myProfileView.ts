/**
 * Smart Hostel Management System - My Profile View (Student)
 */

import { authService } from '../../services/authService';
import { dataService } from '../../services/dataService';
import { escapeHtml, formatDate } from '../../utils/helpers';

export function renderMyProfileView(): string {
  const session = authService.getCurrentSession();
  const student = dataService.getStudent(session.studentId || 'STU-1021');
  if (!student) {
    return '<div class="alert alert-danger m-4">Student profile not found.</div>';
  }

  const hostel = dataService.getHostel(student.hostelId);

  return `
    <div class="container-fluid p-3 p-md-4" id="profileContainer">
      <!-- Breadcrumb & Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><a href="#dashboard" class="nav-link-route" data-route="dashboard">Home</a></li>
              <li class="breadcrumb-item active" aria-current="page">My Profile</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <i class="bi bi-person-badge-fill text-primary"></i> Resident Student Profile
          </h3>
          <p class="text-muted small mb-0">Official academic, residential allocation and emergency records</p>
        </div>
        <div class="d-flex gap-2">
          <a href="#my-room" class="btn btn-outline-primary btn-sm nav-link-route" data-route="my-room">
            <i class="bi bi-door-closed me-1"></i>My Room Details
          </a>
        </div>
      </div>

      <!-- Main Profile Card -->
      <div class="row g-4">
        <!-- Profile Left Card -->
        <div class="col-lg-4">
          <div class="card border-0 shadow-sm bg-white text-center p-4 h-100">
            <div class="position-relative d-inline-block mx-auto mb-3">
              <img src="${student.photo}" alt="${student.name}" class="rounded-circle border border-3 border-primary shadow-sm" style="width: 110px; height: 110px; object-fit: cover;">
              <span class="position-absolute bottom-0 end-0 badge rounded-pill bg-success p-2">
                <i class="bi bi-check-lg"></i>
              </span>
            </div>
            <h4 class="fw-bold text-dark mb-1">${escapeHtml(student.name)}</h4>
            <div class="text-primary font-monospace fw-bold mb-2">${student.studentId}</div>
            <div class="badge bg-light text-dark border mb-3">${student.course}</div>

            <div class="border-top pt-3 text-start small">
              <div class="d-flex justify-content-between py-1">
                <span class="text-muted">Enrollment Status:</span>
                <span class="badge bg-success">Active Resident</span>
              </div>
              <div class="d-flex justify-content-between py-1">
                <span class="text-muted">Admission Date:</span>
                <strong class="text-dark">${formatDate(student.admissionDate)}</strong>
              </div>
              <div class="d-flex justify-content-between py-1">
                <span class="text-muted">Blood Group:</span>
                <strong class="text-danger">${student.bloodGroup}</strong>
              </div>
              <div class="d-flex justify-content-between py-1">
                <span class="text-muted">Biometric Status:</span>
                <span class="text-success"><i class="bi bi-fingerprint me-1"></i>Enrolled</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Details Right Card -->
        <div class="col-lg-8">
          <div class="card border-0 shadow-sm bg-white h-100">
            <div class="card-header bg-white border-bottom py-3">
              <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-card-text text-primary me-2"></i>Official Registration Information</h6>
            </div>
            <div class="card-body p-4">
              <!-- Academic & Hostel Group -->
              <h6 class="fw-bold text-secondary text-uppercase small mb-3">Residential Allocation</h6>
              <div class="row g-3 mb-4">
                <div class="col-md-6">
                  <div class="p-3 bg-light rounded">
                    <small class="text-muted d-block">Allocated Hostel Block</small>
                    <strong class="text-dark">${hostel ? hostel.name : 'Block A - Aryabhata'}</strong>
                  </div>
                </div>
                <div class="col-md-3">
                  <div class="p-3 bg-light rounded">
                    <small class="text-muted d-block">Room Number</small>
                    <strong class="text-primary fs-6">Room ${student.roomNumber}</strong>
                  </div>
                </div>
                <div class="col-md-3">
                  <div class="p-3 bg-light rounded">
                    <small class="text-muted d-block">Bed Assignment</small>
                    <strong class="text-dark fs-6">Bed #${student.bedNumber}</strong>
                  </div>
                </div>
              </div>

              <!-- Contact Information -->
              <h6 class="fw-bold text-secondary text-uppercase small mb-3">Contact Details</h6>
              <div class="row g-3 mb-4">
                <div class="col-md-6">
                  <div class="p-3 bg-light rounded">
                    <small class="text-muted d-block">Personal Email</small>
                    <span class="font-monospace text-dark">${student.email}</span>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="p-3 bg-light rounded">
                    <small class="text-muted d-block">Personal Phone</small>
                    <span class="font-monospace text-dark">${student.phone}</span>
                  </div>
                </div>
              </div>

              <!-- Parent / Guardian Information -->
              <h6 class="fw-bold text-secondary text-uppercase small mb-3">Parent & Emergency Contact</h6>
              <div class="row g-3">
                <div class="col-md-6">
                  <div class="p-3 bg-light rounded">
                    <small class="text-muted d-block">Parent / Guardian Name</small>
                    <strong class="text-dark">${escapeHtml(student.parentName)}</strong>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="p-3 bg-light rounded">
                    <small class="text-muted d-block">Parent Emergency Contact Phone</small>
                    <span class="font-monospace text-dark">${student.parentContact}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
