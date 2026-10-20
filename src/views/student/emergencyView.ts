/**
 * Smart Hostel Management System - Emergency Center (24x7)
 */

import { dataService } from '../../services/dataService';
import { openAppModal } from '../../components/modal';

export function renderEmergencyView(): string {
  const hostels = dataService.getHostels();

  return `
    <div class="container-fluid p-3 p-md-4" id="emergencyContainer">
      <!-- Breadcrumb & Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><a href="#dashboard" class="nav-link-route" data-route="dashboard">Home</a></li>
              <li class="breadcrumb-item active" aria-current="page">Emergency Center</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-danger mb-0 d-flex align-items-center gap-2">
            <i class="bi bi-shield-exclamation text-danger"></i> 24x7 Hostel Emergency & SOS Center
          </h3>
          <p class="text-muted small mb-0">Direct hotlines for medical emergencies, security alerts, and hostel administration</p>
        </div>
        <button class="btn btn-danger btn-sm fw-bold px-3 shadow-sm trigger-sos-btn">
          <i class="bi bi-broadcast me-1"></i>Report Urgent SOS
        </button>
      </div>

      <!-- Quick Dial Grid -->
      <div class="row g-3 mb-4">
        <!-- Medical Ambulance -->
        <div class="col-md-6 col-xl-3">
          <div class="card border-0 shadow-sm bg-white h-100 border-start border-4 border-danger">
            <div class="card-body p-3">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="badge bg-danger">MEDICAL 24x7</span>
                <i class="bi bi-hospital fs-4 text-danger"></i>
              </div>
              <h5 class="fw-bold text-dark mb-1">Campus Health Center</h5>
              <p class="small text-muted mb-2">Immediate emergency doctor, ambulance, and first aid dispensary.</p>
              <div class="d-grid">
                <a href="tel:108" class="btn btn-outline-danger btn-sm fw-bold">
                  <i class="bi bi-telephone-outbound me-1"></i>Call 108 / Ext 4499
                </a>
              </div>
            </div>
          </div>
        </div>

        <!-- Campus Security Main Gate -->
        <div class="col-md-6 col-xl-3">
          <div class="card border-0 shadow-sm bg-white h-100 border-start border-4 border-primary">
            <div class="card-body p-3">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="badge bg-primary">SECURITY 24x7</span>
                <i class="bi bi-shield-lock-fill fs-4 text-primary"></i>
              </div>
              <h5 class="fw-bold text-dark mb-1">Main Gate Security Control</h5>
              <p class="small text-muted mb-2">Perimeter patrol, quick response team, and lost ID assistance.</p>
              <div class="d-grid">
                <a href="tel:+919876543211" class="btn btn-outline-primary btn-sm fw-bold">
                  <i class="bi bi-telephone-outbound me-1"></i>Call +91 98765 43211
                </a>
              </div>
            </div>
          </div>
        </div>

        <!-- Chief Warden -->
        <div class="col-md-6 col-xl-3">
          <div class="card border-0 shadow-sm bg-white h-100 border-start border-4 border-warning">
            <div class="card-body p-3">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="badge bg-warning text-dark">CHIEF WARDEN</span>
                <i class="bi bi-person-badge-fill fs-4 text-warning"></i>
              </div>
              <h5 class="fw-bold text-dark mb-1">Dr. K. Ramanathan</h5>
              <p class="small text-muted mb-2">Chief Hostel Warden • Residence Quarters Block W-1.</p>
              <div class="d-grid">
                <a href="tel:+919876543210" class="btn btn-outline-warning text-dark btn-sm fw-bold">
                  <i class="bi bi-telephone-outbound me-1"></i>Call +91 98765 43210
                </a>
              </div>
            </div>
          </div>
        </div>

        <!-- Fire Safety -->
        <div class="col-md-6 col-xl-3">
          <div class="card border-0 shadow-sm bg-white h-100 border-start border-4 border-dark">
            <div class="card-body p-3">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="badge bg-dark">FIRE & DISASTER</span>
                <i class="bi bi-fire fs-4 text-danger"></i>
              </div>
              <h5 class="fw-bold text-dark mb-1">Campus Fire Response</h5>
              <p class="small text-muted mb-2">Fire extinguishers installed at every 30m in each hostel wing.</p>
              <div class="d-grid">
                <a href="tel:101" class="btn btn-outline-dark btn-sm fw-bold">
                  <i class="bi bi-telephone-outbound me-1"></i>Call 101 / Ext 4410
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Evacuation & Emergency Guidelines Card -->
      <div class="card border-0 shadow-sm bg-white mb-4">
        <div class="card-header bg-white border-bottom py-3">
          <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-signpost-2 text-primary me-2"></i>Campus Emergency Evacuation Protocol</h6>
        </div>
        <div class="card-body p-4">
          <div class="row g-4">
            <div class="col-md-4">
              <div class="p-3 bg-light rounded h-100">
                <h6 class="fw-bold text-dark mb-2"><i class="bi bi-fire text-danger me-2"></i>In Case of Fire Alarm</h6>
                <ul class="small text-muted mb-0 ps-3">
                  <li>Do NOT use elevators. Always use designated fire exit stairs.</li>
                  <li>Crawl low under smoke towards the illuminated exit signs.</li>
                  <li>Assemble at the central sports ground muster point.</li>
                </ul>
              </div>
            </div>
            <div class="col-md-4">
              <div class="p-3 bg-light rounded h-100">
                <h6 class="fw-bold text-dark mb-2"><i class="bi bi-heart-pulse text-danger me-2"></i>Medical Emergency at Night</h6>
                <ul class="small text-muted mb-0 ps-3">
                  <li>Contact floor prefect or caretaker at ground floor immediately.</li>
                  <li>Campus motorized ambulance arrives in under 4 minutes.</li>
                  <li>Free 24x7 first-aid and emergency doctor on call.</li>
                </ul>
              </div>
            </div>
            <div class="col-md-4">
              <div class="p-3 bg-light rounded h-100">
                <h6 class="fw-bold text-dark mb-2"><i class="bi bi-lightning text-warning me-2"></i>Severe Power / Utility Failure</h6>
                <ul class="small text-muted mb-0 ps-3">
                  <li>Automatic diesel generator kicks in within 45 seconds.</li>
                  <li>Corridor emergency lights are backed by independent battery packs.</li>
                  <li>Report sparking or exposed wiring directly to electrical helpline.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function showSosModal(): void {
  const modalBody = `
    <div>
      <div class="alert alert-danger py-2 px-3 small mb-3">
        <i class="bi bi-exclamation-triangle-fill me-1"></i>
        <strong>URGENT SOS DISPATCH:</strong> This will trigger an immediate high-priority SMS and alarm notification to the Warden On-Duty and Campus Security Guard Desk.
      </div>

      <div class="mb-3">
        <label class="form-label small fw-bold text-dark">Nature of Urgent Situation</label>
        <select class="form-select form-select-sm" id="sosEmergencyType">
          <option value="Medical Emergency">Severe Medical Emergency / Unconscious</option>
          <option value="Fire Hazard">Fire / Smoke / Electrical Sparking</option>
          <option value="Security Incident">Unauthorized Trespasser / Safety Concern</option>
          <option value="Other Crisis">Other Urgent Life/Property Risk</option>
        </select>
      </div>

      <div class="mb-3">
        <label class="form-label small fw-bold text-dark">Your Exact Current Location</label>
        <input type="text" class="form-control form-control-sm" id="sosLocation" value="Block A (Aryabhata) - Room 203" required>
      </div>

      <div class="mb-3">
        <label class="form-label small fw-bold text-dark">Additional Details (Optional)</label>
        <textarea class="form-control form-control-sm" id="sosDetails" rows="2" placeholder="Describe symptoms or immediate danger..."></textarea>
      </div>
    </div>
  `;

  const footer = `
    <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Cancel</button>
    <button type="button" class="btn btn-danger btn-sm fw-bold confirm-sos-send-btn">
      <i class="bi bi-broadcast me-1"></i>Broadcast SOS Alert Now
    </button>
  `;

  openAppModal({
    title: '<i class="bi bi-broadcast text-danger"></i> Dispatch Emergency SOS Alert',
    body: modalBody,
    footer,
    size: 'sm',
  });
}
