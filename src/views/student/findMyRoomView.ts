/**
 * Smart Hostel Management System - Find My Room Feature
 * Internal hostel navigation route visualizer
 */

import { authService } from '../../services/authService';
import { dataService } from '../../services/dataService';
import { escapeHtml } from '../../utils/helpers';

export function renderFindMyRoomView(selectedHostelId?: string, selectedFloor?: number, selectedRoomNum?: string): string {
  const session = authService.getCurrentSession();
  const student = session.role === 'STUDENT' ? dataService.getStudent(session.studentId || 'STU-1021') : null;

  const hostels = dataService.getHostels();
  const defaultHostelId = selectedHostelId || (student?.hostelId ? student.hostelId : hostels[0].id);
  const hostel = dataService.getHostel(defaultHostelId) || hostels[0];

  const defaultFloor = selectedFloor !== undefined ? selectedFloor : student ? 2 : 1;
  const hostelRooms = dataService.getRooms(defaultHostelId, defaultFloor);
  const defaultRoomNum = selectedRoomNum || (student?.roomNumber ? student.roomNumber : hostelRooms[0]?.roomNumber || '203');
  const targetRoom = hostelRooms.find((r) => r.roomNumber === defaultRoomNum) || hostelRooms[0];

  const floorLabel = defaultFloor === 0 ? 'Ground Floor (G)' : defaultFloor === 1 ? '1st Floor' : '2nd Floor';
  const wingLabel = targetRoom ? targetRoom.wing : 'Central Corridor';

  return `
    <div class="container-fluid p-3 p-md-4" id="findMyRoomContainer">
      <!-- Breadcrumb & Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><a href="#dashboard" class="nav-link-route" data-route="dashboard">Home</a></li>
              <li class="breadcrumb-item active" aria-current="page">Find My Room</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <i class="bi bi-compass-fill text-primary"></i> Find My Room - Internal Hostel Navigator
          </h3>
          <p class="text-muted small mb-0">Step-by-step corridor pathfinder and directional landmarks from campus gate to room</p>
        </div>
        ${
          student?.roomNumber
            ? `
          <button type="button" class="btn btn-sm btn-outline-primary" id="selectMyRoomQuickBtn" data-hostel="${student.hostelId}" data-floor="2" data-room="${student.roomNumber}">
            <i class="bi bi-geo-fill me-1"></i>Route to My Room (${student.roomNumber})
          </button>
        `
            : ''
        }
      </div>

      <!-- Selector Filter Card -->
      <div class="card border-0 shadow-sm bg-white mb-4">
        <div class="card-body p-3">
          <div class="row g-3 align-items-end">
            <!-- Hostel Selector -->
            <div class="col-md-4">
              <label class="form-label small fw-bold text-muted mb-1"><i class="bi bi-buildings me-1"></i>1. Select Hostel Block</label>
              <select class="form-select form-select-sm" id="routeHostelSelect">
                ${hostels
                  .map(
                    (h) => `
                  <option value="${h.id}" ${h.id === defaultHostelId ? 'selected' : ''}>${h.name}</option>
                `
                  )
                  .join('')}
              </select>
            </div>

            <!-- Floor Selector -->
            <div class="col-md-4">
              <label class="form-label small fw-bold text-muted mb-1"><i class="bi bi-layers me-1"></i>2. Select Floor</label>
              <select class="form-select form-select-sm" id="routeFloorSelect">
                <option value="0" ${defaultFloor === 0 ? 'selected' : ''}>Ground Floor (Rooms G01-G06)</option>
                <option value="1" ${defaultFloor === 1 ? 'selected' : ''}>1st Floor (Rooms 101-106)</option>
                <option value="2" ${defaultFloor === 2 ? 'selected' : ''}>2nd Floor (Rooms 201-206)</option>
              </select>
            </div>

            <!-- Room Selector -->
            <div class="col-md-3">
              <label class="form-label small fw-bold text-muted mb-1"><i class="bi bi-door-closed me-1"></i>3. Select Destination Room</label>
              <select class="form-select form-select-sm" id="routeRoomSelect">
                ${hostelRooms
                  .map(
                    (r) => `
                  <option value="${r.roomNumber}" ${r.roomNumber === defaultRoomNum ? 'selected' : ''}>Room ${r.roomNumber} (${r.roomType})</option>
                `
                  )
                  .join('')}
              </select>
            </div>

            <!-- Recalculate Button -->
            <div class="col-md-1">
              <button class="btn btn-sm btn-primary w-100" id="updateRouteBtn" title="Update Navigation Path">
                <i class="bi bi-arrow-repeat"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Route Visualizer Diagram -->
      <div class="card border-0 shadow-sm bg-white mb-4">
        <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
          <div>
            <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-signpost-split-fill text-primary me-2"></i>Visual Navigation Pathway</h6>
            <small class="text-muted">Direct pathway: Campus Main Gate ➔ ${hostel.code} ➔ ${floorLabel} ➔ Room ${defaultRoomNum}</small>
          </div>
          <span class="badge bg-success bg-opacity-15 text-success border border-success border-opacity-25 px-2 py-1">
            <i class="bi bi-clock-history me-1"></i>Est. Walking: ~3 Mins
          </span>
        </div>
        <div class="card-body p-4">
          <!-- Step Sequence Cards -->
          <div class="row g-3 align-items-stretch text-center">
            <!-- Step 1: Main Gate -->
            <div class="col-md-3">
              <div class="p-3 border rounded h-100 bg-light position-relative">
                <div class="badge bg-secondary mb-2">CHECKPOINT 1</div>
                <div class="my-2"><i class="bi bi-shield-shaded fs-1 text-primary"></i></div>
                <h6 class="fw-bold text-dark mb-1">Campus Main Gate</h6>
                <p class="small text-muted mb-0">Biometric security check and ID card scanner booth.</p>
              </div>
            </div>

            <!-- Arrow 1 -->
            <div class="col-12 d-md-none text-center my-1">
              <i class="bi bi-arrow-down fs-4 text-primary"></i>
            </div>

            <!-- Step 2: Hostel Block -->
            <div class="col-md-3">
              <div class="p-3 border rounded h-100 bg-light position-relative">
                <div class="badge bg-primary mb-2">CHECKPOINT 2</div>
                <div class="my-2"><i class="bi bi-buildings fs-1 text-primary"></i></div>
                <h6 class="fw-bold text-dark mb-1">${hostel.code} Entrance</h6>
                <p class="small text-muted mb-0">Enter through North quadrangle foyer past the Warden office.</p>
              </div>
            </div>

            <!-- Arrow 2 -->
            <div class="col-12 d-md-none text-center my-1">
              <i class="bi bi-arrow-down fs-4 text-primary"></i>
            </div>

            <!-- Step 3: Floor & Lift -->
            <div class="col-md-3">
              <div class="p-3 border rounded h-100 bg-light position-relative">
                <div class="badge bg-info text-dark mb-2">CHECKPOINT 3</div>
                <div class="my-2"><i class="bi bi-stairs fs-1 text-info"></i></div>
                <h6 class="fw-bold text-dark mb-1">${floorLabel}</h6>
                <p class="small text-muted mb-0">
                  ${
                    defaultFloor === 0
                      ? 'Stay on Ground Level past notice board.'
                      : defaultFloor === 1
                      ? 'Take Left Stairwell / Elevator to 1st Floor.'
                      : 'Take Center Stairwell or Lift B to 2nd Floor.'
                  }
                </p>
              </div>
            </div>

            <!-- Arrow 3 -->
            <div class="col-12 d-md-none text-center my-1">
              <i class="bi bi-arrow-down fs-4 text-primary"></i>
            </div>

            <!-- Step 4: Room Destination -->
            <div class="col-md-3">
              <div class="p-3 border border-2 border-success rounded h-100 bg-success bg-opacity-10 position-relative">
                <div class="badge bg-success text-white mb-2">DESTINATION</div>
                <div class="my-2"><i class="bi bi-door-open-fill fs-1 text-success"></i></div>
                <h6 class="fw-bold text-success mb-1">Room ${defaultRoomNum}</h6>
                <p class="small text-dark mb-0">Located in <strong>${wingLabel}</strong>, marked with digital brass room plate.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Turn-by-Turn Wayfinding Details & Floor Blueprint -->
      <div class="row g-4">
        <!-- Turn by Turn Instructions -->
        <div class="col-lg-6">
          <div class="card border-0 shadow-sm bg-white h-100">
            <div class="card-header bg-white border-bottom py-3">
              <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-list-ol text-primary me-2"></i>Turn-by-Turn Wayfinding Guide</h6>
            </div>
            <div class="card-body p-3">
              <div class="d-flex flex-column gap-3">
                <div class="d-flex gap-3 align-items-start">
                  <div class="badge rounded-pill bg-primary p-2 fs-6">1</div>
                  <div>
                    <h6 class="fw-bold mb-1 text-dark">Enter Campus Gate 1 (Engineering Enclave)</h6>
                    <p class="small text-muted mb-0">Walk straight for 80 meters along the Palm Avenue walkway towards the hostel quadrangle.</p>
                  </div>
                </div>

                <div class="d-flex gap-3 align-items-start">
                  <div class="badge rounded-pill bg-primary p-2 fs-6">2</div>
                  <div>
                    <h6 class="fw-bold mb-1 text-dark">Enter ${hostel.name.split('(')[0]} Foyer</h6>
                    <p class="small text-muted mb-0">Swipe your student smart card at the automated glass turnstile gate.</p>
                  </div>
                </div>

                <div class="d-flex gap-3 align-items-start">
                  <div class="badge rounded-pill bg-primary p-2 fs-6">3</div>
                  <div>
                    <h6 class="fw-bold mb-1 text-dark">Access ${floorLabel}</h6>
                    <p class="small text-muted mb-0">
                      ${
                        defaultFloor === 0
                          ? 'Proceed straight down the main lobby corridor.'
                          : `Use Elevator #2 or take the central granite staircase to level ${defaultFloor}.`
                      }
                    </p>
                  </div>
                </div>

                <div class="d-flex gap-3 align-items-start">
                  <div class="badge rounded-pill bg-success p-2 fs-6">4</div>
                  <div>
                    <h6 class="fw-bold mb-1 text-dark">Arrive at ${wingLabel}</h6>
                    <p class="small text-muted mb-0">
                      Turn towards the <strong>${wingLabel}</strong> corridor sign. Room <strong>${defaultRoomNum}</strong> is directly situated next to the central water dispenser and fire hose cabinet.
                    </p>
                  </div>
                </div>
              </div>

              <div class="alert alert-light border mt-4 mb-0 small">
                <i class="bi bi-info-circle text-primary me-2"></i>
                <strong>Assistance needed?</strong> Contact Caretaker desk at Ground Floor lobby or call Ext. 4402.
              </div>
            </div>
          </div>
        </div>

        <!-- Illustrated Floor Corridor Blueprint -->
        <div class="col-lg-6">
          <div class="card border-0 shadow-sm bg-white h-100">
            <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
              <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-diagram-2 text-primary me-2"></i>Floor Diagram (${floorLabel})</h6>
              <span class="badge bg-light text-dark border font-monospace">Target: Room ${defaultRoomNum}</span>
            </div>
            <div class="card-body p-3">
              <div class="border rounded p-3 bg-light text-center">
                <div class="fw-bold text-secondary mb-3 small text-uppercase">
                  <i class="bi bi-arrow-left me-1"></i> West Wing — Central Lobby & Elevators — East Wing <i class="bi bi-arrow-right ms-1"></i>
                </div>

                <!-- Visual Mini Room Corridor -->
                <div class="row g-2 justify-content-center">
                  ${hostelRooms
                    .map((r) => {
                      const isTarget = r.roomNumber === defaultRoomNum;
                      return `
                      <div class="col-4 col-sm-3">
                        <div class="p-2 border rounded ${
                          isTarget
                            ? 'bg-success text-white fw-bold shadow border-success'
                            : 'bg-white text-dark'
                        }" style="font-size: 0.8rem;">
                          ${isTarget ? '<i class="bi bi-geo-alt-fill me-1"></i>' : ''}
                          Room ${r.roomNumber}
                          <div style="font-size: 0.65rem;" class="${isTarget ? 'text-white' : 'text-muted'}">${r.roomType.split(' ')[0]}</div>
                        </div>
                      </div>
                    `;
                    })
                    .join('')}
                </div>

                <div class="p-3 bg-white border rounded mt-3 text-start small">
                  <div class="fw-bold text-dark mb-1"><i class="bi bi-signpost me-1 text-primary"></i>Corridor Landmarks:</div>
                  <ul class="mb-0 ps-3 text-muted">
                    <li>Emergency evacuation stairwell located at both ends of the wing.</li>
                    <li>Drinking water purifier RO station located at central hall.</li>
                    <li>Wi-Fi Access Point: Cisco AP-Floor${defaultFloor}-Central.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
