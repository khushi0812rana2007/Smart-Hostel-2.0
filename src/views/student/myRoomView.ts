/**
 * Smart Hostel Management System - My Room View
 */

import { authService } from '../../services/authService';
import { dataService } from '../../services/dataService';
import { formatCurrency, escapeHtml, getRoomStatusColor } from '../../utils/helpers';
import { openAppModal } from '../../components/modal';

export function renderMyRoomView(): string {
  const session = authService.getCurrentSession();
  const student = dataService.getStudent(session.studentId || 'STU-1021');
  if (!student) {
    return '<div class="alert alert-danger m-4">Student record not found.</div>';
  }

  const hostel = dataService.getHostel(student.hostelId);
  const roomId = `${student.hostelId}_R${student.roomNumber}`;
  const room = dataService.getRoom(roomId);
  const beds = dataService.getBeds(roomId);
  const roommates = dataService.getRoommates(student.hostelId, student.roomNumber);
  const roomComplaints = dataService.getComplaints().filter((c) => c.roomNumber === student.roomNumber);

  const statusColor = room ? getRoomStatusColor(room.status) : null;

  return `
    <div class="container-fluid p-3 p-md-4">
      <!-- Breadcrumb & Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><a href="#dashboard" class="nav-link-route" data-route="dashboard">Home</a></li>
              <li class="breadcrumb-item active" aria-current="page">My Room</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-dark mb-0">Room ${student.roomNumber} Overview</h3>
          <p class="text-muted small mb-0">${hostel ? hostel.name : 'Campus Hostel'} • Floor ${room ? room.floor : 2} • ${room ? room.wing : 'Central Wing'}</p>
        </div>
        <div class="d-flex gap-2">
          <a href="#find-my-room" class="btn btn-outline-info text-dark btn-sm nav-link-route" data-route="find-my-room">
            <i class="bi bi-signpost-2 me-1"></i>Find Route to Room
          </a>
          <a href="#complaints" class="btn btn-warning text-dark btn-sm nav-link-route" data-route="complaints">
            <i class="bi bi-tools me-1"></i>Raise Room Complaint
          </a>
        </div>
      </div>

      <!-- Room Spec Cards -->
      <div class="row g-3 mb-4">
        <div class="col-6 col-md-3">
          <div class="card border-0 shadow-sm bg-white p-3">
            <small class="text-muted text-uppercase fw-semibold" style="font-size: 0.7rem;">ROOM TYPE</small>
            <h5 class="fw-bold mb-0 text-dark mt-1">${room ? room.roomType : 'Triple Sharing'}</h5>
            <small class="text-muted">${room ? room.capacity : 3} Persons Capacity</small>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card border-0 shadow-sm bg-white p-3">
            <small class="text-muted text-uppercase fw-semibold" style="font-size: 0.7rem;">OCCUPANCY STATUS</small>
            <div class="mt-1">
              <span class="badge ${statusColor ? statusColor.badgeClass : 'bg-primary'}">${room ? room.status : 'Occupied'}</span>
            </div>
            <small class="text-muted">${room ? `${room.currentOccupancy} of ${room.capacity} beds filled` : '2/3 occupied'}</small>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card border-0 shadow-sm bg-white p-3">
            <small class="text-muted text-uppercase fw-semibold" style="font-size: 0.7rem;">ASSIGNED BED</small>
            <h5 class="fw-bold mb-0 text-primary mt-1">Bed #${student.bedNumber}</h5>
            <small class="text-muted">Window Side Berth</small>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card border-0 shadow-sm bg-white p-3">
            <small class="text-muted text-uppercase fw-semibold" style="font-size: 0.7rem;">BASE SEMESTER RENT</small>
            <h5 class="fw-bold mb-0 text-success mt-1">${formatCurrency(room ? room.baseFee : 18000)}</h5>
            <small class="text-muted">Includes electricity & Wi-Fi</small>
          </div>
        </div>
      </div>

      <!-- Visual Bed Representation -->
      <div class="card border-0 shadow-sm mb-4 bg-white">
        <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
          <div>
            <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-layout-three-columns text-primary me-2"></i>Bed Allocation Map (Room ${student.roomNumber})</h6>
            <small class="text-muted">Interactive bed position and current occupant status</small>
          </div>
          <span class="badge bg-light text-muted border">Capacity: ${room ? room.capacity : 3} Beds</span>
        </div>
        <div class="card-body p-4">
          <div class="row g-3">
            ${
              beds.length === 0
                ? '<div class="col-12 text-muted">No beds configured.</div>'
                : beds
                    .map((b) => {
                      const occupant = b.studentId ? dataService.getStudent(b.studentId) : null;
                      const isMe = b.studentId === student.studentId;

                      return `
                  <div class="col-md-4">
                    <div class="card border ${
                      isMe
                        ? 'border-2 border-primary bg-primary bg-opacity-10'
                        : b.isOccupied
                        ? 'border-info border-opacity-50 bg-light'
                        : 'border-dashed border-success bg-success bg-opacity-10'
                    } h-100 shadow-xs">
                      <div class="card-body p-3 text-center">
                        <div class="d-flex justify-content-between align-items-center mb-2">
                          <span class="badge ${b.isOccupied ? 'bg-secondary' : 'bg-success'}">
                            ${b.isOccupied ? 'Occupied' : 'Vacant'}
                          </span>
                          <span class="fw-bold font-monospace text-dark">Bed #${b.bedNumber}</span>
                        </div>

                        <div class="my-3">
                          <i class="bi ${b.isOccupied ? 'bi-person-badge-fill text-primary' : 'bi-plus-circle-dotted text-success'} fs-1"></i>
                        </div>

                        ${
                          occupant
                            ? `
                          <h6 class="fw-bold mb-1 text-dark">${escapeHtml(occupant.name)} ${isMe ? '<span class="badge bg-primary ms-1">You</span>' : ''}</h6>
                          <div class="text-muted small font-monospace">${occupant.studentId}</div>
                          <div class="text-secondary small mt-1">${occupant.course.split(' ')[0]} (Sem ${occupant.semester})</div>
                          <div class="badge bg-white border text-dark mt-2"><i class="bi bi-telephone me-1"></i>${occupant.phone}</div>
                        `
                            : `
                          <h6 class="fw-bold text-success mb-1">Available Bed</h6>
                          <p class="text-muted small mb-0">Open for new student allocation by Warden.</p>
                        `
                        }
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

      <!-- Two Column Details: Roommates and Amenities -->
      <div class="row g-4 mb-4">
        <!-- Roommate Contacts -->
        <div class="col-lg-7">
          <div class="card border-0 shadow-sm bg-white h-100">
            <div class="card-header bg-white border-bottom py-3">
              <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-people text-primary me-2"></i>Resident Directory for Room ${student.roomNumber}</h6>
            </div>
            <div class="card-body p-0">
              <div class="table-responsive">
                <table class="table table-hover align-middle mb-0">
                  <thead class="table-light">
                    <tr>
                      <th class="ps-3">Student</th>
                      <th>Bed</th>
                      <th>Branch & Year</th>
                      <th>Contact</th>
                      <th>Emergency / Parent</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${
                      roommates.length === 0
                        ? '<tr><td colspan="5" class="text-center py-4 text-muted">No roommates assigned.</td></tr>'
                        : roommates
                            .map(
                              (r) => `
                        <tr>
                          <td class="ps-3">
                            <div class="d-flex align-items-center gap-2">
                              <img src="${r.photo}" alt="${r.name}" class="rounded-circle border" style="width: 36px; height: 36px; object-fit: cover;">
                              <div>
                                <div class="fw-bold text-dark">${escapeHtml(r.name)} ${r.studentId === student.studentId ? '<span class="badge bg-primary" style="font-size: 0.6rem;">You</span>' : ''}</div>
                                <small class="text-muted font-monospace">${r.studentId}</small>
                              </div>
                            </div>
                          </td>
                          <td><span class="badge bg-light text-dark border">#${r.bedNumber}</span></td>
                          <td><small class="text-secondary">${r.course.split(' ')[0]}<br>Sem ${r.semester}</small></td>
                          <td><small class="font-monospace text-dark">${r.phone}</small></td>
                          <td>
                            <small class="d-block text-dark">${r.parentName}</small>
                            <small class="text-muted font-monospace">${r.parentContact}</small>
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

        <!-- Room Amenities & Rules -->
        <div class="col-lg-5">
          <div class="card border-0 shadow-sm bg-white h-100">
            <div class="card-header bg-white border-bottom py-3">
              <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-check2-circle text-success me-2"></i>Room Amenities & Housekeeping</h6>
            </div>
            <div class="card-body p-3">
              <ul class="list-group list-group-flush mb-3">
                <li class="list-group-item px-0 py-2 d-flex justify-content-between align-items-center">
                  <span><i class="bi bi-wifi text-primary me-2"></i>Wi-Fi Network</span>
                  <span class="badge bg-light text-dark border font-monospace">Campus_Hostel_2.4G / 5G</span>
                </li>
                <li class="list-group-item px-0 py-2 d-flex justify-content-between align-items-center">
                  <span><i class="bi bi-droplet text-info me-2"></i>Washroom Assignment</span>
                  <span class="small text-muted">Attached 2nd Floor Central</span>
                </li>
                <li class="list-group-item px-0 py-2 d-flex justify-content-between align-items-center">
                  <span><i class="bi bi-trash text-secondary me-2"></i>Housekeeping Schedule</span>
                  <span class="small text-muted">Mon, Wed, Fri (10:00 AM)</span>
                </li>
                <li class="list-group-item px-0 py-2 d-flex justify-content-between align-items-center">
                  <span><i class="bi bi-lightning-charge text-warning me-2"></i>Power Sockets</span>
                  <span class="small text-muted">2 Per Bed + Surge Protector</span>
                </li>
                <li class="list-group-item px-0 py-2 d-flex justify-content-between align-items-center">
                  <span><i class="bi bi-shield-check text-success me-2"></i>Inventory Status</span>
                  <span class="badge bg-success">Verified at Check-in</span>
                </li>
              </ul>

              <div class="p-3 bg-light rounded small">
                <div class="fw-bold text-dark mb-1"><i class="bi bi-info-circle me-1 text-primary"></i>Room Guidelines:</div>
                <ul class="mb-0 ps-3 text-muted">
                  <li>Quiet study hours: 10:00 PM to 06:00 AM daily.</li>
                  <li>High-wattage immersion heaters are strictly prohibited.</li>
                  <li>Keep room keys safe; replacement fee applies for lost keys.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Room Complaints -->
      <div class="card border-0 shadow-sm bg-white">
        <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
          <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-clock-history text-secondary me-2"></i>Recent Maintenance History (Room ${student.roomNumber})</h6>
          <a href="#complaints" class="btn btn-sm btn-outline-primary nav-link-route" data-route="complaints">
            Submit New Issue
          </a>
        </div>
        <div class="card-body p-3">
          ${
            roomComplaints.length === 0
              ? '<p class="text-muted text-center py-3 mb-0">No complaints registered for this room.</p>'
              : `
            <div class="table-responsive">
              <table class="table table-sm table-hover align-middle mb-0">
                <thead class="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Reported By</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${roomComplaints
                    .map(
                      (c) => `
                    <tr>
                      <td class="font-monospace small fw-bold">${c.complaintId}</td>
                      <td><span class="badge bg-light text-dark border">${c.category}</span></td>
                      <td class="small text-truncate" style="max-width: 250px;">${escapeHtml(c.description)}</td>
                      <td class="small">${c.studentName}</td>
                      <td class="small text-muted">${c.date}</td>
                      <td><span class="badge ${c.status === 'RESOLVED' ? 'bg-success' : 'bg-warning text-dark'}">${c.status}</span></td>
                    </tr>
                  `
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
          `
          }
        </div>
      </div>
    </div>
  `;
}

export function showRoomDetailModal(roomId: string): void {
  const room = dataService.getRoom(roomId);
  if (!room) return;

  const hostel = dataService.getHostel(room.hostelId);
  const beds = dataService.getBeds(roomId);
  const students = dataService.getStudents();
  const roomStudents = students.filter((s) => s.hostelId === room.hostelId && s.roomNumber === room.roomNumber);
  const statusColor = getRoomStatusColor(room.status);

  const modalBody = `
    <div class="p-2">
      <div class="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
        <div>
          <h5 class="fw-bold text-dark mb-0">Room ${room.roomNumber}</h5>
          <small class="text-muted">${hostel ? hostel.name : room.hostelId} • Floor ${room.floor} • ${room.wing}</small>
        </div>
        <span class="badge ${statusColor.badgeClass}">${statusColor.label}</span>
      </div>

      <div class="row g-3 mb-4">
        <div class="col-6 col-md-3">
          <div class="bg-light p-2 rounded text-center">
            <small class="text-muted d-block">Room Type</small>
            <strong class="text-dark">${room.roomType}</strong>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="bg-light p-2 rounded text-center">
            <small class="text-muted d-block">Capacity</small>
            <strong class="text-dark">${room.capacity} Berths</strong>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="bg-light p-2 rounded text-center">
            <small class="text-muted d-block">Occupancy</small>
            <strong class="text-dark">${room.currentOccupancy} / ${room.capacity}</strong>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="bg-light p-2 rounded text-center">
            <small class="text-muted d-block">Base Fee</small>
            <strong class="text-primary">${formatCurrency(room.baseFee)}</strong>
          </div>
        </div>
      </div>

      <h6 class="fw-bold text-dark mb-2">Beds & Occupants (${beds.length})</h6>
      <div class="list-group mb-3">
        ${beds
          .map((b) => {
            const occ = roomStudents.find((s) => s.bedNumber === b.bedNumber);
            return `
            <div class="list-group-item d-flex justify-content-between align-items-center">
              <div>
                <span class="fw-bold text-dark">Bed Berth #${b.bedNumber}</span>
                ${occ ? `<div class="small text-secondary">${escapeHtml(occ.name)} (${occ.course}, Sem ${occ.semester})</div>` : '<div class="small text-success">Vacant & Ready for Allocation</div>'}
              </div>
              <span class="badge ${b.isOccupied ? 'bg-danger' : 'bg-success'}">${b.isOccupied ? 'Occupied' : 'Vacant'}</span>
            </div>
          `;
          })
          .join('')}
      </div>

      <h6 class="fw-bold text-dark mb-2">Room Amenities</h6>
      <div class="d-flex flex-wrap gap-2">
        ${room.amenities.map((a) => `<span class="badge bg-light text-dark border"><i class="bi bi-check2 text-success me-1"></i>${a}</span>`).join('')}
      </div>
    </div>
  `;

  openAppModal({
    title: `<i class="bi bi-door-open-fill text-primary"></i> Room ${room.roomNumber} Inventory Specification`,
    body: modalBody,
    size: 'lg',
  });
}
