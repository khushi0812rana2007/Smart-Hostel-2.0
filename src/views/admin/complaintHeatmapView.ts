/**
 * Smart Hostel Management System - Complaint Heatmap & Analytics
 * Important Unique Feature: Visual hotspot breakdown by block & floor
 */

import { dataService } from '../../services/dataService';
import { escapeHtml } from '../../utils/helpers';

export function renderComplaintHeatmapView(): string {
  const hostels = dataService.getHostels();
  const rooms = dataService.getRooms();
  const complaints = dataService.getComplaints();

  const floors = [
    { num: 0, label: 'Ground Floor' },
    { num: 1, label: '1st Floor' },
    { num: 2, label: '2nd Floor' },
  ];

  // Helper to compute stats for a block and floor
  const getFloorComplaints = (hostelId: string, floorNum: number) => {
    return complaints.filter((c) => {
      const room = rooms.find((r) => r.hostelId === c.hostelId && r.roomNumber === c.roomNumber);
      return c.hostelId === hostelId && room && room.floor === floorNum;
    });
  };

  return `
    <div class="container-fluid p-3 p-md-4" id="complaintHeatmapContainer">
      <!-- Breadcrumb & Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><a href="#dashboard" class="nav-link-route" data-route="dashboard">Warden Home</a></li>
              <li class="breadcrumb-item"><a href="#admin-complaints" class="nav-link-route" data-route="admin-complaints">Complaints</a></li>
              <li class="breadcrumb-item active" aria-current="page">Complaint Heatmap</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <i class="bi bi-bar-chart-steps text-danger"></i> Maintenance Hotspot & Complaint Heatmap
          </h3>
          <p class="text-muted small mb-0">Structural spatial analytics: pinpoint high-frequency infrastructure defects across hostel wings and floors</p>
        </div>
        <a href="#admin-complaints" class="btn btn-outline-primary btn-sm nav-link-route" data-route="admin-complaints">
          <i class="bi bi-list-task me-1"></i>Complaints Queue
        </a>
      </div>

      <!-- Heatmap Legend Bar -->
      <div class="card border-0 shadow-sm bg-white mb-4">
        <div class="card-body p-3">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div class="d-flex align-items-center gap-3">
              <span class="small fw-bold text-dark"><i class="bi bi-fire me-1 text-danger"></i>Hotspot Density Intensity:</span>
              <div class="d-flex align-items-center gap-1 small">
                <span class="d-inline-block rounded" style="width: 14px; height: 14px; background-color: #dc3545;"></span>
                <span>High Frequency (4+ Issues)</span>
              </div>
              <div class="d-flex align-items-center gap-1 small">
                <span class="d-inline-block rounded" style="width: 14px; height: 14px; background-color: #ffc107;"></span>
                <span>Medium Frequency (2-3 Issues)</span>
              </div>
              <div class="d-flex align-items-center gap-1 small">
                <span class="d-inline-block rounded" style="width: 14px; height: 14px; background-color: #198754;"></span>
                <span>Low / Normal (0-1 Issues)</span>
              </div>
            </div>
            <span class="badge bg-light text-muted border font-monospace">Analyzed: ${complaints.length} Total Records</span>
          </div>
        </div>
      </div>

      <!-- Heatmap Matrix by Hostel Block -->
      <div class="row g-4 mb-4">
        ${hostels
          .map((h) => {
            return `
            <div class="col-lg-6">
              <div class="card border-0 shadow-sm bg-white h-100">
                <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
                  <div>
                    <h6 class="fw-bold mb-0 text-dark">${h.name} (${h.code})</h6>
                    <small class="text-muted">${h.type} • Spatial Analysis</small>
                  </div>
                  <span class="badge ${h.type.includes('Boys') ? 'bg-primary' : 'bg-danger'}">${h.code}</span>
                </div>
                <div class="card-body p-3">
                  <div class="d-flex flex-column gap-3">
                    ${floors
                      .map((floor) => {
                        const fComplaints = getFloorComplaints(h.id, floor.num);
                        const count = fComplaints.length;
                        const density = count >= 4 ? 'HIGH' : count >= 2 ? 'MEDIUM' : 'LOW';
                        const badgeColor = count >= 4 ? 'bg-danger text-white' : count >= 2 ? 'bg-warning text-dark' : 'bg-success text-white';
                        const borderColor = count >= 4 ? 'border-danger' : count >= 2 ? 'border-warning' : 'border-success';

                        // Group categories for this floor
                        const catCounts: Record<string, number> = {};
                        fComplaints.forEach((c) => {
                          catCounts[c.category] = (catCounts[c.category] || 0) + 1;
                        });

                        return `
                        <div class="border ${borderColor} rounded p-3 bg-light bg-opacity-50">
                          <div class="d-flex justify-content-between align-items-center mb-2">
                            <div>
                              <strong class="text-dark">${floor.label}</strong>
                              <span class="badge ${badgeColor} ms-2">${density} HOTSPOT (${count} Issues)</span>
                            </div>
                            <small class="text-muted font-monospace">${count} Tickets</small>
                          </div>

                          <div class="progress mb-2" style="height: 8px;">
                            <div class="progress-bar ${
                              density === 'HIGH' ? 'bg-danger' : density === 'MEDIUM' ? 'bg-warning' : 'bg-success'
                            }" role="progressbar" style="width: ${Math.min(100, count * 20)}%;"></div>
                          </div>

                          <div class="d-flex flex-wrap gap-1 mt-2">
                            ${
                              Object.keys(catCounts).length === 0
                                ? '<small class="text-success"><i class="bi bi-check-circle me-1"></i>No open infrastructure defects reported.</small>'
                                : Object.entries(catCounts)
                                    .map(
                                      ([cat, cCount]) => `
                                  <span class="badge bg-white text-dark border shadow-xs" style="font-size: 0.72rem;">
                                    ${cat}: <strong>${cCount}</strong>
                                  </span>
                                `
                                    )
                                    .join('')
                            }
                          </div>
                        </div>
                      `;
                      })
                      .join('')}
                  </div>
                </div>
              </div>
            </div>
          `;
          })
          .join('')}
      </div>

      <!-- Root Cause Analysis & Preventive Recommendations -->
      <div class="card border-0 shadow-sm bg-white">
        <div class="card-header bg-white border-bottom py-3">
          <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-lightbulb text-warning me-2"></i>Infrastructure Insights & Preventive Recommendations</h6>
        </div>
        <div class="card-body p-4">
          <div class="row g-3">
            <div class="col-md-4">
              <div class="p-3 bg-light rounded h-100">
                <h6 class="fw-bold text-danger mb-1"><i class="bi bi-lightning-charge me-1"></i>Electrical Load Alert</h6>
                <p class="small text-muted mb-0">
                  Block A Floor 2 exhibits frequent switchboard and fan complaints. Electrical substation voltage regulator inspection is scheduled for this weekend.
                </p>
              </div>
            </div>
            <div class="col-md-4">
              <div class="p-3 bg-light rounded h-100">
                <h6 class="fw-bold text-primary mb-1"><i class="bi bi-droplet me-1"></i>Plumbing Pressure Balance</h6>
                <p class="small text-muted mb-0">
                  Ground floor central washrooms encounter 40% higher water usage during 07:00-08:30 AM peak hours. Overhead auxiliary tank booster pump activated.
                </p>
              </div>
            </div>
            <div class="col-md-4">
              <div class="p-3 bg-light rounded h-100">
                <h6 class="fw-bold text-success mb-1"><i class="bi bi-wifi me-1"></i>Wi-Fi Mesh Coverage</h6>
                <p class="small text-muted mb-0">
                  West Wing rooms previously had signal dropouts. New dual-band access point AP-04 installed with latency reduced to 12ms.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
