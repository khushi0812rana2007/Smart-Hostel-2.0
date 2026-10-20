/**
 * Smart Hostel Management System - Hostels & Rooms Grid (Admin)
 */

import { dataService } from '../../services/dataService';
import { getRoomStatusColor, formatCurrency } from '../../utils/helpers';

export function renderHostelsRoomsView(filterHostel: string = 'ALL', filterStatus: string = 'ALL'): string {
  const hostels = dataService.getHostels();
  let rooms = dataService.getRooms();

  if (filterHostel !== 'ALL') {
    rooms = rooms.filter((r) => r.hostelId === filterHostel);
  }

  if (filterStatus !== 'ALL') {
    rooms = rooms.filter((r) => r.status === filterStatus);
  }

  const allRoomsCount = dataService.getRooms().length;
  const availableCount = dataService.getRooms().filter((r) => r.status === 'Available').length;
  const partialCount = dataService.getRooms().filter((r) => r.status === 'Partially Occupied').length;
  const fullCount = dataService.getRooms().filter((r) => r.status === 'Fully Occupied').length;
  const maintenanceCount = dataService.getRooms().filter((r) => r.status === 'Maintenance').length;

  return `
    <div class="container-fluid p-3 p-md-4" id="hostelsRoomsContainer">
      <!-- Breadcrumb & Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><a href="#dashboard" class="nav-link-route" data-route="dashboard">Warden Home</a></li>
              <li class="breadcrumb-item active" aria-current="page">Hostels & Rooms</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <i class="bi bi-buildings-fill text-primary"></i> Hostels, Blocks & Room Inventory
          </h3>
          <p class="text-muted small mb-0">Manage residential blocks, maintenance flags, and physical bed allocations</p>
        </div>
        <div class="d-flex gap-2">
          <a href="#hostel-map" class="btn btn-outline-primary btn-sm nav-link-route" data-route="hostel-map">
            <i class="bi bi-map me-1"></i>Visual Floor Map
          </a>
          <a href="#smart-allocation" class="btn btn-primary btn-sm nav-link-route" data-route="smart-allocation">
            <i class="bi bi-magic me-1"></i>Smart Allocation
          </a>
        </div>
      </div>

      <!-- Hostel Blocks Overview Cards -->
      <div class="row g-3 mb-4">
        ${hostels
          .map((h) => {
            const hRooms = dataService.getRooms(h.id);
            const totalBeds = hRooms.reduce((a, b) => a + b.capacity, 0);
            const occBeds = hRooms.reduce((a, b) => a + b.currentOccupancy, 0);
            const occPct = totalBeds > 0 ? Math.round((occBeds / totalBeds) * 100) : 0;

            return `
            <div class="col-lg-6">
              <div class="card border-0 shadow-sm bg-white p-4 h-100">
                <div class="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <span class="badge ${h.type.includes('Boys') ? 'bg-primary' : 'bg-danger'} mb-1">${h.type}</span>
                    <h5 class="fw-bold text-dark mb-0">${h.name}</h5>
                    <small class="text-muted font-monospace">${h.code} • ${h.floors} Floors (${(h.wings || []).join(', ')})</small>
                  </div>
                  <div class="text-end">
                    <h4 class="fw-bold text-dark mb-0">${occPct}%</h4>
                    <small class="text-muted">Occupancy</small>
                  </div>
                </div>

                <div class="progress my-3" style="height: 10px;">
                  <div class="progress-bar ${occPct > 80 ? 'bg-danger' : 'bg-primary'}" role="progressbar" style="width: ${occPct}%;"></div>
                </div>

                <div class="row g-2 text-center small border-top pt-2">
                  <div class="col-4">
                    <span class="text-muted d-block" style="font-size: 0.7rem;">ROOMS</span>
                    <strong class="text-dark">${hRooms.length}</strong>
                  </div>
                  <div class="col-4">
                    <span class="text-muted d-block" style="font-size: 0.7rem;">TOTAL BEDS</span>
                    <strong class="text-dark">${totalBeds}</strong>
                  </div>
                  <div class="col-4">
                    <span class="text-muted d-block" style="font-size: 0.7rem;">VACANT BEDS</span>
                    <strong class="text-success">${totalBeds - occBeds}</strong>
                  </div>
                </div>
              </div>
            </div>
          `;
          })
          .join('')}
      </div>

      <!-- Filters Bar -->
      <div class="card border-0 shadow-sm bg-white mb-4">
        <div class="card-body p-3">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
            <!-- Status Buttons -->
            <div class="d-flex flex-wrap gap-1">
              <button type="button" class="btn btn-sm ${
                filterStatus === 'ALL' ? 'btn-primary' : 'btn-outline-secondary'
              } room-status-filter-btn" data-status="ALL">
                All Rooms (${allRoomsCount})
              </button>
              <button type="button" class="btn btn-sm ${
                filterStatus === 'Available' ? 'btn-success' : 'btn-outline-success'
              } room-status-filter-btn" data-status="Available">
                Available (${availableCount})
              </button>
              <button type="button" class="btn btn-sm ${
                filterStatus === 'Partially Occupied' ? 'btn-primary' : 'btn-outline-primary'
              } room-status-filter-btn" data-status="Partially Occupied">
                Partially Occupied (${partialCount})
              </button>
              <button type="button" class="btn btn-sm ${
                filterStatus === 'Fully Occupied' ? 'btn-danger' : 'btn-outline-danger'
              } room-status-filter-btn" data-status="Fully Occupied">
                Fully Occupied (${fullCount})
              </button>
              <button type="button" class="btn btn-sm ${
                filterStatus === 'Maintenance' ? 'btn-warning text-dark' : 'btn-outline-warning text-dark'
              } room-status-filter-btn" data-status="Maintenance">
                Maintenance (${maintenanceCount})
              </button>
            </div>

            <!-- Block Selector -->
            <div class="d-flex align-items-center gap-2">
              <span class="small fw-bold text-muted">Hostel:</span>
              <select class="form-select form-select-sm" id="adminRoomHostelSelect" style="width: 170px;">
                <option value="ALL" ${filterHostel === 'ALL' ? 'selected' : ''}>All Hostels</option>
                ${hostels
                  .map(
                    (h) => `
                  <option value="${h.id}" ${filterHostel === h.id ? 'selected' : ''}>${h.name}</option>
                `
                  )
                  .join('')}
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Room Cards Grid -->
      <div class="row g-3">
        ${
          rooms.length === 0
            ? '<div class="col-12 text-center py-5 text-muted">No rooms match the selected filters.</div>'
            : rooms
                .map((r) => {
                  const statusColor = getRoomStatusColor(r.status);
                  const isMaintenance = r.status === 'Maintenance';

                  return `
            <div class="col-sm-6 col-md-4 col-xl-3">
              <div class="card border ${statusColor.borderClass} shadow-xs bg-white h-100 position-relative">
                <div class="card-body p-3 d-flex flex-column">
                  <div class="d-flex justify-content-between align-items-center mb-2">
                    <span class="badge ${statusColor.badgeClass}">${r.status}</span>
                    <small class="text-muted font-monospace">Floor ${r.floor}</small>
                  </div>

                  <div class="d-flex align-items-baseline gap-2 mb-1">
                    <h4 class="fw-bold text-dark font-monospace mb-0">Room ${r.roomNumber}</h4>
                    <span class="badge bg-light text-dark border">${r.roomType.split(' ')[0]}</span>
                  </div>

                  <div class="text-muted small mb-2">${r.wing} • Capacity: ${r.capacity} Beds</div>

                  <!-- Bed progress -->
                  <div class="d-flex align-items-center gap-2 mb-3">
                    <div class="progress flex-grow-1" style="height: 6px;">
                      <div class="progress-bar ${
                        r.currentOccupancy === r.capacity ? 'bg-danger' : 'bg-primary'
                      }" role="progressbar" style="width: ${(r.currentOccupancy / r.capacity) * 100}%;"></div>
                    </div>
                    <small class="text-dark font-monospace">${r.currentOccupancy}/${r.capacity}</small>
                  </div>

                  <!-- Amenities -->
                  <div class="d-flex flex-wrap gap-1 mb-3">
                    ${r.amenities
                      .slice(0, 3)
                      .map((a) => `<span class="badge bg-light text-secondary border" style="font-size: 0.65rem;">${a}</span>`)
                      .join('')}
                  </div>

                  <!-- Action Buttons -->
                  <div class="mt-auto pt-2 border-top d-flex gap-2">
                    <button type="button" class="btn btn-outline-primary btn-sm flex-grow-1 view-room-detail-btn" data-room-id="${r.roomId}">
                      <i class="bi bi-eye me-1"></i>Inspect
                    </button>
                    <button type="button" class="btn btn-sm ${
                      isMaintenance ? 'btn-outline-success' : 'btn-outline-warning text-dark'
                    } toggle-maintenance-btn" data-room-id="${r.roomId}" title="${
                    isMaintenance ? 'Clear Maintenance' : 'Mark as Maintenance'
                  }">
                      <i class="bi ${isMaintenance ? 'bi-check-circle' : 'bi-tools'}"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          `;
                })
                .join('')
        }
      </div>
    </div>
  `;
}
