/**
 * Smart Hostel Management System - B.Tech Web Technology Viva Guide & MySQL Schema
 * Specially created for 200-mark Semester 3 examination defense
 */

import { dataService } from '../../services/dataService';
import { escapeHtml } from '../../utils/helpers';

export function renderVivaSchemaView(): string {
  const mysqlSchema = dataService.generateMySQLSchema();

  return `
    <div class="container-fluid p-3 p-md-4" id="vivaSchemaContainer">
      <!-- Breadcrumb & Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><a href="#dashboard" class="nav-link-route" data-route="dashboard">Warden Home</a></li>
              <li class="breadcrumb-item active" aria-current="page">B.Tech Viva Guide</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <i class="bi bi-mortarboard text-info"></i> B.Tech 3rd-Sem Project Viva & MySQL Architecture
          </h3>
          <p class="text-muted small mb-0">Prepared for 200-mark Web Technology live project examination & external viva defense</p>
        </div>
        <div class="d-flex gap-2">
          <button type="button" class="btn btn-primary btn-sm fw-bold copy-sql-btn">
            <i class="bi bi-clipboard-check me-1"></i>Copy MySQL DDL Script
          </button>
        </div>
      </div>

      <!-- Viva Quick Cheat Sheet Cards -->
      <div class="row g-3 mb-4">
        <div class="col-md-3">
          <div class="card border-0 shadow-sm bg-white p-3 h-100 border-start border-4 border-primary">
            <span class="text-muted small fw-bold">DATABASE NORMALIZATION</span>
            <h5 class="fw-bold text-dark mb-1 mt-2">3NF Compliant</h5>
            <small class="text-muted">Zero transitive dependencies. Tables separated by entity responsibility.</small>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card border-0 shadow-sm bg-white p-3 h-100 border-start border-4 border-success">
            <span class="text-muted small fw-bold">RELATIONAL INTEGRITY</span>
            <h5 class="fw-bold text-dark mb-1 mt-2">Foreign Keys & Cascades</h5>
            <small class="text-muted">Hostels -> Rooms -> Beds -> Student Allocations with ON DELETE CASCADE.</small>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card border-0 shadow-sm bg-white p-3 h-100 border-start border-4 border-warning">
            <span class="text-muted small fw-bold">FRONTEND ARCHITECTURE</span>
            <h5 class="fw-bold text-dark mb-1 mt-2">Vanilla JS + Bootstrap 5</h5>
            <small class="text-muted">Modular ES6, zero frontend bloat, semantic HTML5, Hash routing.</small>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card border-0 shadow-sm bg-white p-3 h-100 border-start border-4 border-info">
            <span class="text-muted small fw-bold">DATA PERSISTENCE LAYER</span>
            <h5 class="fw-bold text-dark mb-1 mt-2">Service-Repository Pattern</h5>
            <small class="text-muted">Abstract DataService ready for seamless Express.js / MySQL REST API plug-in.</small>
          </div>
        </div>
      </div>

      <!-- Tab Navigation for Viva Topics -->
      <div class="card border-0 shadow-sm bg-white mb-4">
        <div class="card-header bg-white border-bottom p-0">
          <ul class="nav nav-tabs card-header-tabs m-0 border-0" id="vivaTabs" role="tablist">
            <li class="nav-item">
              <button class="nav-link active fw-semibold py-3 px-4" id="sql-schema-tab" data-bs-toggle="tab" data-bs-target="#sql-schema-pane" type="button">
                <i class="bi bi-filetype-sql me-2 text-primary"></i>MySQL DDL (CREATE TABLES)
              </button>
            </li>
            <li class="nav-item">
              <button class="nav-link fw-semibold py-3 px-4" id="er-model-tab" data-bs-toggle="tab" data-bs-target="#er-model-pane" type="button">
                <i class="bi bi-diagram-3 me-2 text-success"></i>Entity-Relationship Architecture
              </button>
            </li>
            <li class="nav-item">
              <button class="nav-link fw-semibold py-3 px-4" id="qa-tab" data-bs-toggle="tab" data-bs-target="#qa-pane" type="button">
                <i class="bi bi-question-circle me-2 text-danger"></i>Frequently Asked Viva Q&A (200 Marks)
              </button>
            </li>
          </ul>
        </div>

        <div class="card-body p-4">
          <div class="tab-content" id="vivaTabContent">
            <!-- Pane 1: MySQL Schema Code Block -->
            <div class="tab-pane fade show active" id="sql-schema-pane" role="tabpanel">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <span class="small text-muted">Complete production MySQL schema script matching this web application:</span>
                <button type="button" class="btn btn-outline-secondary btn-sm copy-sql-btn">
                  <i class="bi bi-clipboard me-1"></i>Copy DDL
                </button>
              </div>
              <pre class="bg-dark text-light p-3 rounded font-monospace small" style="max-height: 520px; overflow-y: auto;" id="sqlScriptPre"><code>${escapeHtml(mysqlSchema)}</code></pre>
            </div>

            <!-- Pane 2: ER Model & Tables Table -->
            <div class="tab-pane fade" id="er-model-pane" role="tabpanel">
              <h5 class="fw-bold text-dark mb-3">Relational Database Entity Map</h5>
              <div class="table-responsive">
                <table class="table table-bordered align-middle">
                  <thead class="table-light">
                    <tr>
                      <th>Table Name</th>
                      <th>Primary Key</th>
                      <th>Foreign Keys (Relational Links)</th>
                      <th>Purpose in System</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td class="fw-bold font-monospace text-primary">hostels</td>
                      <td class="font-monospace">hostel_id</td>
                      <td class="text-muted">None (Master parent)</td>
                      <td class="small">Stores hostel blocks (Boys Block A, Girls Block B, wings, floors).</td>
                    </tr>
                    <tr>
                      <td class="fw-bold font-monospace text-primary">rooms</td>
                      <td class="font-monospace">room_id</td>
                      <td class="font-monospace text-secondary">hostel_id &rarr; hostels.hostel_id</td>
                      <td class="small">Room number, floor number, wing, capacity (1/2/3), status.</td>
                    </tr>
                    <tr>
                      <td class="fw-bold font-monospace text-primary">beds</td>
                      <td class="font-monospace">bed_id</td>
                      <td class="font-monospace text-secondary">room_id &rarr; rooms.room_id</td>
                      <td class="small">Individual bed numbers within rooms; maintains granular vacancy tracking.</td>
                    </tr>
                    <tr>
                      <td class="fw-bold font-monospace text-primary">students</td>
                      <td class="font-monospace">student_id</td>
                      <td class="font-monospace text-secondary">hostel_id, room_id, bed_id</td>
                      <td class="small">Resident registry, academic branch, year, parent emergency phone.</td>
                    </tr>
                    <tr>
                      <td class="fw-bold font-monospace text-primary">complaints</td>
                      <td class="font-monospace">complaint_id</td>
                      <td class="font-monospace text-secondary">student_id, hostel_id</td>
                      <td class="small">Maintenance work orders, category, priority, status, assigned staff.</td>
                    </tr>
                    <tr>
                      <td class="fw-bold font-monospace text-primary">leave_requests</td>
                      <td class="font-monospace">leave_id</td>
                      <td class="font-monospace text-secondary">student_id &rarr; students.student_id</td>
                      <td class="small">Outpass applications, travel dates, destination, approval status.</td>
                    </tr>
                    <tr>
                      <td class="fw-bold font-monospace text-primary">gate_passes</td>
                      <td class="font-monospace">pass_id</td>
                      <td class="font-monospace text-secondary">student_id, leave_id</td>
                      <td class="small">Digital scannable QR movement tokens, gate timestamps, security status.</td>
                    </tr>
                    <tr>
                      <td class="fw-bold font-monospace text-primary">fee_payments</td>
                      <td class="font-monospace">payment_id</td>
                      <td class="font-monospace text-secondary">student_id &rarr; students.student_id</td>
                      <td class="small">Semester fee invoices, transaction reference, payment status, receipts.</td>
                    </tr>
                    <tr>
                      <td class="fw-bold font-monospace text-primary">mess_menu</td>
                      <td class="font-monospace">menu_id</td>
                      <td class="text-muted">None (Master calendar)</td>
                      <td class="small">7-day rotating meal schedules (Breakfast, Lunch, Snacks, Dinner).</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Pane 3: Frequently Asked Viva Q&A -->
            <div class="tab-pane fade" id="qa-pane" role="tabpanel">
              <div class="accordion" id="vivaQaAccordion">
                <!-- Q1 -->
                <div class="accordion-item border-0 mb-3 shadow-xs">
                  <h2 class="accordion-header" id="headingQ1">
                    <button class="accordion-button fw-bold text-dark collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseQ1">
                      1. How is this system normalized, and why is it in 3NF?
                    </button>
                  </h2>
                  <div id="collapseQ1" class="accordion-collapse collapse" data-bs-parent="#vivaQaAccordion">
                    <div class="accordion-body small text-secondary">
                      <strong>Examiner Answer:</strong> Our database design is in 3rd Normal Form (3NF) because:
                      <ul class="mt-2 mb-0">
                        <li><strong>1NF:</strong> All column attributes are atomic (no arrays or repeating groups stored in single cells; amenities are normalized in production junction tables).</li>
                        <li><strong>2NF:</strong> It is in 1NF and contains no partial dependencies — all non-key attributes are fully functionally dependent on the entire primary key.</li>
                        <li><strong>3NF:</strong> It is in 2NF and contains zero transitive dependencies. For example, hostel building details like <code>hostels.floors</code> are kept in the <code>hostels</code> table, not repeated inside the <code>students</code> or <code>rooms</code> table. A room only references <code>hostel_id</code>.</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <!-- Q2 -->
                <div class="accordion-item border-0 mb-3 shadow-xs">
                  <h2 class="accordion-header" id="headingQ2">
                    <button class="accordion-button fw-bold text-dark collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseQ2">
                      2. What makes your Smart Room Allocation feature intelligent?
                    </button>
                  </h2>
                  <div id="collapseQ2" class="accordion-collapse collapse" data-bs-parent="#vivaQaAccordion">
                    <div class="accordion-body small text-secondary">
                      <strong>Examiner Answer:</strong> Unlike conventional hostel systems that simply find the first vacant bed, our smart allocation engine runs a multi-criteria heuristic scoring algorithm that weights:
                      <ul class="mt-2 mb-0">
                        <li><strong>Gender Partitioning:</strong> Strictly isolates allocations to the designated Block A (Boys) or Block B (Girls).</li>
                        <li><strong>Department & Year Cohort Affinity:</strong> Pairs students with peers from the same branch (e.g. CSE) or semester, boosting collaboration.</li>
                        <li><strong>Spatial & Floor Preference:</strong> Considers lower floors for medical requirements or student preference.</li>
                        <li><strong>Roommate Compatibility Analyzer:</strong> Evaluates circadian sleep rhythm, quiet study habits, and cleanliness factors before suggesting room allocations.</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <!-- Q3 -->
                <div class="accordion-item border-0 mb-3 shadow-xs">
                  <h2 class="accordion-header" id="headingQ3">
                    <button class="accordion-button fw-bold text-dark collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseQ3">
                      3. Why did you use Bootstrap 5 and Vanilla JS instead of heavy frameworks?
                    </button>
                  </h2>
                  <div id="collapseQ3" class="accordion-collapse collapse" data-bs-parent="#vivaQaAccordion">
                    <div class="accordion-body small text-secondary">
                      <strong>Examiner Answer:</strong> In B.Tech Web Technology fundamentals, understanding standard DOM manipulation, ES6 modular architecture, and the native browser event loop is paramount. Vanilla JS + Bootstrap 5 delivers:
                      <ul class="mt-2 mb-0">
                        <li>Near-zero bundle overhead (lightning-fast execution and render speed).</li>
                        <li>Total transparency in DOM updates without shadow DOM abstractions.</li>
                        <li>High portability — the entire frontend can be served via standard Apache, Nginx, or Express static servers with zero complex build dependencies.</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <!-- Q4 -->
                <div class="accordion-item border-0 shadow-xs">
                  <h2 class="accordion-header" id="headingQ4">
                    <button class="accordion-button fw-bold text-dark collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseQ4">
                      4. How does the system transition from local client storage to MySQL?
                    </button>
                  </h2>
                  <div id="collapseQ4" class="accordion-collapse collapse" data-bs-parent="#vivaQaAccordion">
                    <div class="accordion-body small text-secondary">
                      <strong>Examiner Answer:</strong> We employed the <strong>Repository / Service Pattern</strong> in <code>dataService.ts</code>. The frontend components never execute raw database storage calls directly; they call methods like <code>dataService.getStudents()</code> or <code>dataService.addComplaint()</code>. To switch to a live MySQL backend, we only need to point the fetch calls in <code>dataService</code> to an Express.js REST API with the <code>mysql2</code> driver; not a single line of UI component code needs to change!
                    </div>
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
