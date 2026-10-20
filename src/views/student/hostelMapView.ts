/**
 * Smart Hostel Management System - Interactive Hostel Map
 * Important Unique Feature: Visual interactive floor-plan style architecture
 */

import { authService } from '../../services/authService';
import { dataService } from '../../services/dataService';
import { getRoomStatusColor, escapeHtml, formatCurrency } from '../../utils/helpers';
import { openAppModal } from '../../components/modal';

export function renderHostelMapView(selectedHostelId?: string, selectedFloor?: number): string {
  const session = authService.getCurrentSession();
  const isStudent = session.role === 'STUDENT';
  const myStudent = isStudent ? dataService.getStudent(session.studentId || 'STU-1021') : null;

  const hostels = dataService.getHostels();
  const currentHostelId = selectedHostelId || (myStudent?.hostelId ? myStudent.hostelId : hostels[0].id);
  const hostel = dataService.getHostel(currentHostelId) || hostels[0];

  const allHostelRooms = dataService.getRooms(currentHostelId);
  const floors = [
    { num: 0, label: 'Ground Floor (G)' },
    { num: 1, label: 'First Floor (1)' },
    { num: 2, label: 'Second Floor (2)' },
    { num: 3, label: 'Third Floor (3)' },
  ];

  // Stats for this hostel
  const totalBeds = allHostelRooms.reduce((acc, r) => acc + r.capacity, 0);
  const occupiedBeds = allHostelRooms.reduce((acc, r) => acc + r.currentOccupancy, 0);
  const availableBeds = totalBeds - occupiedBeds;
  const maintenanceRooms = allHostelRooms.filter((r) => r.status === 'Maintenance').length;

  return `
    <div class="container-fluid p-3 p-md-4" id="hostelMapContainer">
      <!-- Breadcrumb & Title -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><a href="#dashboard" class="nav-link-route" data-route="dashboard">Home</a></li>
              <li class="breadcrumb-item active" aria-current="page">Hostel Map</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <i class="bi bi-map-fill text-primary"></i> Interactive Visual Hostel Map
          </h3>
          <p class="text-muted small mb-0">Floor-by-floor clickable architecture, real-time bed capacity and room status monitor</p>
        </div>
        <div class="d-flex align-items-center gap-2">
          <!-- Block Switcher -->
          <div class="btn-group" role="group" aria-label="Hostel Block Switcher">
            ${hostels
              .map(
                (h) => `
              <button type="button" class="btn btn-sm ${
                h.id === currentHostelId ? 'btn-primary fw-bold' : 'btn-outline-secondary'
              } hostel-select-btn" data-hostel-id="${h.id}">
                <i class="bi bi-building me-1"></i>${h.code} (${h.type})
              </button>
            `
              )
              .join('')}
          </div>
          <a href="#find-my-room" class="btn btn-sm btn-info text-dark nav-link-route" data-route="find-my-room">
            <i class="bi bi-compass me-1"></i>Find My Room
          </a>
        </div>
      </div>

      <!-- Hostel Header Info Bar -->
      <div class="card border-0 shadow-sm bg-white mb-3">
        <div class="card-body p-3">
          <div class="row align-items-center g-3">
            <div class="col-md-5">
              <h5 class="fw-bold mb-1 text-dark">${hostel.name}</h5>
              <div class="text-muted small">
                <i class="bi bi-geo-alt me-1 text-danger"></i>${hostel.address}
              </div>
              <div class="text-muted small mt-1">
                Warden: <strong>${hostel.wardenName}</strong> • Phone: <span class="font-monospace">${hostel.wardenPhone}</span>
              </div>
            </div>
            <div class="col-md-7">
              <div class="row g-2 text-center">
                <div class="col-3">
                  <div class="p-2 border rounded bg-light">
                    <div class="small text-muted" style="font-size: 0.68rem;">ROOMS</div>
                    <div class="fs-6 fw-bold text-dark">${allHostelRooms.length}</div>
                  </div>
                </div>
                <div class="col-3">
                  <div class="p-2 border rounded bg-light">
                    <div class="small text-muted" style="font-size: 0.68rem;">TOTAL BEDS</div>
                    <div class="fs-6 fw-bold text-dark">${totalBeds}</div>
                  </div>
                </div>
                <div class="col-3">
                  <div class="p-2 border rounded bg-light">
                    <div class="small text-muted" style="font-size: 0.68rem;">OCCUPIED</div>
                    <div class="fs-6 fw-bold text-primary">${occupiedBeds}</div>
                  </div>
                </div>
                <div class="col-3">
                  <div class="p-2 border rounded bg-light">
                    <div class="small text-muted" style="font-size: 0.68rem;">AVAILABLE</div>
                    <div class="fs-6 fw-bold text-success">${availableBeds}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Interactive Map Legend & Filter Bar -->
      <div class="card border-0 shadow-sm bg-white mb-4">
        <div class="card-body p-3">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
            <!-- Legend Items -->
            <div class="d-flex flex-wrap align-items-center gap-3">
              <span class="small fw-bold text-dark me-1"><i class="bi bi-palette me-1"></i>Room Colors:</span>
              <div class="d-flex align-items-center gap-1 small">
                <span class="d-inline-block rounded" style="width: 14px; height: 14px; background-color: #198754;"></span>
                <span>Available</span>
              </div>
              <div class="d-flex align-items-center gap-1 small">
                <span class="d-inline-block rounded" style="width: 14px; height: 14px; background-color: #0d6efd;"></span>
                <span>Partially Occupied</span>
              </div>
              <div class="d-flex align-items-center gap-1 small">
                <span class="d-inline-block rounded" style="width: 14px; height: 14px; background-color: #dc3545;"></span>
                <span>Fully Occupied</span>
              </div>
              <div class="d-flex align-items-center gap-1 small">
                <span class="d-inline-block rounded" style="width: 14px; height: 14px; background-color: #ffc107;"></span>
                <span>Maintenance</span>
              </div>
              <div class="d-flex align-items-center gap-1 small">
                <span class="d-inline-block rounded" style="width: 14px; height: 14px; background-color: #6c757d;"></span>
                <span>Not Available</span>
              </div>
            </div>

            <!-- Floor Quick Filter -->
            <div class="d-flex align-items-center gap-2">
              <span class="small fw-bold text-muted">Floor Filter:</span>
              <select class="form-select form-select-sm" id="mapFloorFilter" style="width: 160px;">
                <option value="all">All Floors</option>
                <option value="0" ${selectedFloor === 0 ? 'selected' : ''}>Ground Floor</option>
                <option value="1" ${selectedFloor === 1 ? 'selected' : ''}>1st Floor</option>
                <option value="2" ${selectedFloor === 2 ? 'selected' : ''}>2nd Floor</option>
                <option value="3" ${selectedFloor === 3 ? 'selected' : ''}>3rd Floor</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Floor-by-Floor Visual Architecture -->
      <div class="d-flex flex-column gap-4" id="hostelFloorsContainer">
        ${floors
          .filter((f) => selectedFloor === undefined || selectedFloor === null || selectedFloor === f.num)
          .map((floor) => {
            const floorRooms = allHostelRooms.filter((r) => r.floor === floor.num);

            return `
            <div class="card border-0 shadow-sm bg-white floor-block-card">
              <div class="card-header bg-light border-bottom py-2 px-3 d-flex justify-content-between align-items-center">
                <div class="d-flex align-items-center gap-2">
                  <span class="badge bg-dark px-2 py-1">${floor.label}</span>
                  <span class="text-muted small">${floorRooms.length} Rooms Configured</span>
                </div>
                <div class="small text-muted">
                  Capacity: <strong>${floorRooms.reduce((a, b) => a + b.capacity, 0)} beds</strong> •
                  Occupied: <strong class="text-primary">${floorRooms.reduce((a, b) => a + b.currentOccupancy, 0)}</strong>
                </div>
              </div>
              <div class="card-body p-3 p-md-4">
                <!-- Visual Floor Corridor Layout -->
                <div class="hostel-floor-blueprint p-3 rounded bg-light border">
                  <!-- East Wing -->
                  <div class="mb-3">
                    <div class="d-flex align-items-center justify-content-between mb-2">
                      <small class="fw-bold text-secondary text-uppercase tracking-wider">
                        <i class="bi bi-arrow-right-square me-1"></i>East Wing Corridor
                      </small>
                      <small class="text-muted" style="font-size: 0.7rem;">Rooms G01-G02 / 101-102 / 201-202</small>
                    </div>
                    <div class="row g-2 g-md-3">
                      ${renderRoomCards(floorRooms.filter((r) => r.wing === 'East Wing'), myStudent)}
                    </div>
                  </div>

                  <!-- Central Corridor Separator -->
                  <div class="d-flex align-items-center justify-content-center my-3 py-2 bg-white rounded border border-dashed text-muted small">
                    <i class="bi bi-arrows-expand me-2 text-primary"></i>
                    <span class="font-monospace fw-semibold">CENTRAL HALLWAY & STAIRWELL / LIFT ACCESS</span>
                    <i class="bi bi-arrows-expand ms-2 text-primary"></i>
                  </div>

                  <!-- Central Wing -->
                  <div class="mb-3">
                    <div class="d-flex align-items-center justify-content-between mb-2">
                      <small class="fw-bold text-secondary text-uppercase tracking-wider">
                        <i class="bi bi-compass me-1"></i>Central Courtyard Wing
                      </small>
                      <small class="text-muted" style="font-size: 0.7rem;">Triple Sharing Rooms (Attached Balcony)</small>
                    </div>
                    <div class="row g-2 g-md-3">
                      ${renderRoomCards(floorRooms.filter((r) => r.wing === 'Central'), myStudent)}
                    </div>
                  </div>

                  <!-- West Wing -->
                  <div>
                    <div class="d-flex align-items-center justify-content-between mb-2">
                      <small class="fw-bold text-secondary text-uppercase tracking-wider">
                        <i class="bi bi-arrow-left-square me-1"></i>West Wing Corridor
                      </small>
                      <small class="text-muted" style="font-size: 0.7rem;">Single & Double Rooms</small>
                    </div>
                    <div class="row g-2 g-md-3">
                      ${renderRoomCards(floorRooms.filter((r) => r.wing === 'West Wing'), myStudent)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          `;
          })
          .join('')}
      </div>
    </div>
  `;
}

function renderRoomCards(rooms: any[], myStudent: any): string {
  if (rooms.length === 0) {
    return '<div class="col-12 text-muted small py-2">No rooms in this wing.</div>';
  }

  return rooms
    .map((room) => {
      const isMyRoom = myStudent && myStudent.hostelId === room.hostelId && myStudent.roomNumber === room.roomNumber;
      const statusColor = getRoomStatusColor(room.status);

      return `
      <div class="col-6 col-sm-4 col-md-3 col-xl-2">
        <div class="room-map-card p-2 rounded border ${statusColor.borderClass} ${
        isMyRoom ? 'my-room-highlight border-3' : ''
      } bg-white shadow-xs cursor-pointer text-center position-relative h-100" 
             data-room-id="${room.roomId}" 
             title="Click to view Room ${room.roomNumber} details">
          ${
            isMyRoom
              ? '<span class="position-absolute top-0 start-50 translate-middle badge bg-primary text-white shadow-sm" style="font-size: 0.6rem; z-index: 10;">YOUR ROOM</span>'
              : ''
          }
          
          <div class="d-flex justify-content-between align-items-center mb-1">
            <span class="badge ${statusColor.badgeClass}" style="font-size: 0.62rem;">${room.status.split(' ')[0]}</span>
            <small class="text-muted" style="font-size: 0.65rem;">${room.roomType.split(' ')[0]}</small>
          </div>

          <div class="py-1">
            <span class="fs-5 fw-bold text-dark font-monospace">${room.roomNumber}</span>
          </div>

          <!-- Mini Bed Pill Display -->
          <div class="d-flex justify-content-center gap-1 my-1">
            ${Array.from({ length: room.capacity })
              .map((_, i) => {
                const isOccupied = i < room.currentOccupancy;
                return `<span class="d-inline-block rounded-circle ${
                  isOccupied ? 'bg-primary' : 'bg-success'
                }" style="width: 8px; height: 8px;" title="Bed ${i + 1}: ${isOccupied ? 'Occupied' : 'Available'}"></span>`;
              })
              .join('')}
          </div>

          <div class="small text-muted font-monospace" style="font-size: 0.72rem;">
            ${room.currentOccupancy}/${room.capacity} Beds
          </div>

          <button type="button" class="btn btn-outline-secondary btn-sm p-0 px-2 mt-2 w-100 view-room-detail-btn" data-room-id="${room.roomId}" style="font-size: 0.68rem;">
            Inspect
          </button>
        </div>
      </div>
    `;
    })
    .join('');
}

// Modal action to show complete room details
export function showRoomDetailModal(roomId: string): void {
  const room = dataService.getRoom(roomId);
  if (!room) return;

  const hostel = dataService.getHostel(room.hostelId);
  const beds = dataService.getBeds(roomId);
  const occupants = dataService.getStudents().filter((s) => s.hostelId === room.hostelId && s.roomNumber === room.roomNumber);
  const complaints = dataService.getComplaints().filter((c) => c.hostelId === room.hostelId && c.roomNumber === room.roomNumber);
  const statusColor = getRoomStatusColor(room.status);

  const session = authService.getCurrentSession();
  const isAdmin = session.role === 'ADMIN';

  const modalBody = `
    <div>
      <!-- Header banner -->
      <div class="d-flex justify-content-between align-items-center mb-3 p-3 rounded bg-light border">
        <div>
          <h4 class="fw-bold mb-0 text-dark">Room ${room.roomNumber}</h4>
          <span class="text-muted small">${hostel ? hostel.name : 'Hostel'} • Floor ${room.floor} • ${room.wing}</span>
        </div>
        <div class="text-end">
          <span class="badge ${statusColor.badgeClass} fs-6">${room.status}</span>
          <div class="text-muted small mt-1">${formatCurrency(room.baseFee)} / semester</div>
        </div>
      </div>

      <!-- Specs Grid -->
      <div class="row g-2 mb-3 text-center">
        <div class="col-4">
          <div class="p-2 border rounded">
            <small class="text-muted d-block" style="font-size: 0.7rem;">ROOM TYPE</small>
            <strong class="text-dark">${room.roomType}</strong>
          </div>
        </div>
        <div class="col-4">
          <div class="p-2 border rounded">
            <small class="text-muted d-block" style="font-size: 0.7rem;">CAPACITY</small>
            <strong class="text-dark">${room.capacity} Beds</strong>
          </div>
        </div>
        <div class="col-4">
          <div class="p-2 border rounded">
            <small class="text-muted d-block" style="font-size: 0.7rem;">VACANT BEDS</small>
            <strong class="text-success">${room.capacity - room.currentOccupancy} Available</strong>
          </div>
        </div>
      </div>

      <!-- Beds & Occupants List -->
      <h6 class="fw-bold text-dark mb-2"><i class="bi bi-layout-split me-1 text-primary"></i>Bed Occupancy Details:</h6>
      <div class="row g-2 mb-3">
        ${beds
          .map((b) => {
            const occ = b.studentId ? occupants.find((o) => o.studentId === b.studentId) : null;
            return `
            <div class="col-md-4">
              <div class="border rounded p-2 text-center ${b.isOccupied ? 'bg-light' : 'bg-success bg-opacity-10 border-success'}">
                <span class="badge ${b.isOccupied ? 'bg-secondary' : 'bg-success'} mb-1">Bed #${b.bedNumber} - ${b.isOccupied ? 'Occupied' : 'Vacant'}</span>
                ${
                  occ
                    ? `
                  <div class="fw-bold small text-dark">${escapeHtml(occ.name)}</div>
                  <small class="text-muted font-monospace d-block" style="font-size: 0.7rem;">${occ.studentId}</small>
                  <small class="text-secondary" style="font-size: 0.7rem;">${occ.course.split(' ')[0]}</small>
                `
                    : `
                  <div class="text-success small fw-semibold">Ready for Allocation</div>
                  <small class="text-muted" style="font-size: 0.7rem;">Unoccupied</small>
                `
                }
              </div>
            </div>
          `;
          })
          .join('')}
      </div>

      <!-- Amenities -->
      <div class="mb-3">
        <h6 class="fw-bold text-dark mb-2"><i class="bi bi-check2-circle me-1 text-success"></i>Room Amenities:</h6>
        <div class="d-flex flex-wrap gap-1">
          ${room.amenities.map((am) => `<span class="badge bg-light text-dark border"><i class="bi bi-check me-1 text-success"></i>${am}</span>`).join('')}
        </div>
      </div>

      <!-- Recent Complaints -->
      <div>
        <h6 class="fw-bold text-dark mb-2"><i class="bi bi-tools me-1 text-warning"></i>Recent Room Complaints:</h6>
        ${
          complaints.length === 0
            ? '<p class="text-muted small mb-0">No open or resolved complaints for this room.</p>'
            : `
          <ul class="list-group list-group-flush border rounded small">
            ${complaints
              .map(
                (c) => `
              <li class="list-group-item d-flex justify-content-between align-items-center py-2">
                <div>
                  <span class="fw-bold text-dark">${c.category}</span>: ${escapeHtml(c.description)}
                  <small class="text-muted d-block">${c.date} • by ${c.studentName}</small>
                </div>
                <span class="badge ${c.status === 'RESOLVED' ? 'bg-success' : 'bg-warning text-dark'}">${c.status}</span>
              </li>
            `
              )
              .join('')}
          </ul>
        `
        }
      </div>
    </div>
  `;

  const footer = `
    <div class="d-flex justify-content-between w-100">
      ${
        isAdmin
          ? `
        <div class="d-flex gap-2">
          <button type="button" class="btn btn-outline-warning btn-sm toggle-maintenance-btn" data-room-id="${room.roomId}">
            <i class="bi bi-tools me-1"></i>${room.status === 'Maintenance' ? 'End Maintenance' : 'Mark Maintenance'}
          </button>
          <a href="#smart-allocation" class="btn btn-primary btn-sm nav-link-route" data-route="smart-allocation" data-bs-dismiss="modal">
            <i class="bi bi-person-plus me-1"></i>Allocate Student
          </a>
        </div>
      `
          : '<div></div>'
      }
      <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Close</button>
    </div>
  `;

  openAppModal({
    title: `<i class="bi bi-door-open-fill text-primary"></i> Room ${room.roomNumber} - Comprehensive Details`,
    body: modalBody,
    footer,
    size: 'lg',
  });
}
