/**
 * Smart Hostel Management System - Visitors View (Student)
 */

import { authService } from '../../services/authService';
import { dataService } from '../../services/dataService';
import { formatDate, escapeHtml } from '../../utils/helpers';

export function renderVisitorsView(): string {
  const session = authService.getCurrentSession();
  const student = dataService.getStudent(session.studentId || 'STU-1021');
  const allVisitors = dataService.getVisitors();
  const myVisitors = student ? allVisitors.filter((v) => v.studentId === student.studentId) : allVisitors;

  return `
    <div class="container-fluid p-3 p-md-4" id="visitorsContainer">
      <!-- Breadcrumb & Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><a href="#dashboard" class="nav-link-route" data-route="dashboard">Home</a></li>
              <li class="breadcrumb-item active" aria-current="page">Visitor Management</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <i class="bi bi-people-fill text-primary"></i> Hostel Visitor Protocol & Log
          </h3>
          <p class="text-muted small mb-0">Authorized parent & guest registrations, visiting hours and gate security check-in</p>
        </div>
      </div>

      <!-- Guidelines Box -->
      <div class="card border-0 shadow-sm bg-white mb-4">
        <div class="card-body p-3">
          <div class="row g-3 align-items-center">
            <div class="col-md-8">
              <h6 class="fw-bold text-dark mb-1"><i class="bi bi-clock-history me-2 text-primary"></i>Official Visiting Hours & Protocol</h6>
              <p class="small text-muted mb-0">
                Weekdays: <strong>04:30 PM to 07:30 PM</strong> • Weekends & Holidays: <strong>10:00 AM to 07:30 PM</strong>. Visitors must present Govt ID proof at Main Gate Security. Outside guests are strictly restricted to the Ground Floor Visitor Lounge.
              </p>
            </div>
            <div class="col-md-4 text-md-end">
              <span class="badge bg-light text-dark border p-2">
                <i class="bi bi-shield-check text-success me-1"></i>Pre-registration Mandatory
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Visitor History Table -->
      <div class="card border-0 shadow-sm bg-white">
        <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
          <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-journal-text text-secondary me-2"></i>My Registered Visitors History</h6>
          <span class="badge bg-light text-dark border">${myVisitors.length} Logs</span>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th class="ps-3">Visitor Name</th>
                  <th>Relationship</th>
                  <th>Contact Number</th>
                  <th>Purpose</th>
                  <th>Arrival Time</th>
                  <th>Departure Time</th>
                  <th>Gate Status</th>
                </tr>
              </thead>
              <tbody>
                ${
                  myVisitors.length === 0
                    ? '<tr><td colspan="7" class="text-center py-4 text-muted">No visitors registered for your room yet.</td></tr>'
                    : myVisitors
                        .map(
                          (v) => `
                    <tr>
                      <td class="ps-3">
                        <div class="fw-bold text-dark">${escapeHtml(v.visitorName)}</div>
                        <small class="text-muted font-monospace">${v.id}</small>
                      </td>
                      <td><span class="badge bg-light text-dark border">${v.relationship}</span></td>
                      <td><span class="font-monospace small text-dark">${v.contactNumber}</span></td>
                      <td class="small text-secondary">${escapeHtml(v.purpose)}</td>
                      <td class="small text-dark">${v.inTime}</td>
                      <td class="small text-muted">${v.outTime || '<span class="badge bg-warning text-dark">Currently In Lounge</span>'}</td>
                      <td>
                        <span class="badge ${v.outTime ? 'bg-secondary' : 'bg-success'}">
                          ${v.outTime ? 'Completed' : 'Active On Campus'}
                        </span>
                      </td>
                    </tr>
                  `
                        )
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
