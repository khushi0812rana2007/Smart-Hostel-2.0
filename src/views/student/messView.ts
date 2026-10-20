/**
 * Smart Hostel Management System - Mess Management & Feedback View (Student)
 */

import { authService } from '../../services/authService';
import { dataService } from '../../services/dataService';
import { escapeHtml, formatDate } from '../../utils/helpers';

export function renderMessView(activeDay: string = 'Monday'): string {
  const session = authService.getCurrentSession();
  const student = dataService.getStudent(session.studentId || 'STU-1021');

  const weeklyMenu = dataService.getMessMenu();
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const todayDayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  const currentMenu = weeklyMenu.find((m) => m.day === activeDay) || weeklyMenu[0];
  const feedbacks = dataService.getMessFeedback();

  // Average rating
  const avgRating = feedbacks.length > 0 ? (feedbacks.reduce((a, b) => a + b.rating, 0) / feedbacks.length).toFixed(1) : '4.5';

  return `
    <div class="container-fluid p-3 p-md-4" id="messContainer">
      <!-- Breadcrumb & Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-1">
              <li class="breadcrumb-item"><a href="#dashboard" class="nav-link-route" data-route="dashboard">Home</a></li>
              <li class="breadcrumb-item active" aria-current="page">Mess & Dining</li>
            </ol>
          </nav>
          <h3 class="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
            <i class="bi bi-cup-hot-fill text-warning"></i> Campus Mess & Dining Hall
          </h3>
          <p class="text-muted small mb-0">Central hostel catering schedule, weekly rotation menu, nutrition & student feedback</p>
        </div>
        <div class="d-flex align-items-center gap-2">
          <span class="badge bg-warning text-dark p-2 px-3 fw-bold">
            <i class="bi bi-star-fill text-dark me-1"></i>Mess Satisfaction: ${avgRating}/5.0
          </span>
        </div>
      </div>

      <!-- Meal Timings Banner -->
      <div class="card border-0 shadow-sm bg-white mb-4">
        <div class="card-body p-3">
          <div class="row g-3 text-center">
            <div class="col-6 col-md-3">
              <div class="p-2 border rounded bg-light">
                <span class="badge bg-warning text-dark mb-1">BREAKFAST</span>
                <div class="fw-bold text-dark font-monospace" style="font-size: 0.85rem;">07:30 AM - 09:30 AM</div>
                <small class="text-muted" style="font-size: 0.7rem;">Hot Tea, Milk & Fresh Fruit</small>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="p-2 border rounded bg-light">
                <span class="badge bg-primary mb-1">LUNCH</span>
                <div class="fw-bold text-dark font-monospace" style="font-size: 0.85rem;">12:30 PM - 02:30 PM</div>
                <small class="text-muted" style="font-size: 0.7rem;">Salad Bar & Butter Milk</small>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="p-2 border rounded bg-light">
                <span class="badge bg-secondary mb-1">EVENING SNACKS</span>
                <div class="fw-bold text-dark font-monospace" style="font-size: 0.85rem;">05:00 PM - 06:15 PM</div>
                <small class="text-muted" style="font-size: 0.7rem;">Tea, Coffee & Savouries</small>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="p-2 border rounded bg-light">
                <span class="badge bg-dark mb-1">DINNER</span>
                <div class="fw-bold text-dark font-monospace" style="font-size: 0.85rem;">07:30 PM - 09:45 PM</div>
                <small class="text-muted" style="font-size: 0.7rem;">Dessert / Sweet included</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Day Switcher Pills -->
      <div class="card border-0 shadow-sm bg-white mb-4">
        <div class="card-body p-2 px-3">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
            <span class="small fw-bold text-muted text-uppercase">Weekly Rotation:</span>
            <div class="d-flex flex-wrap gap-1">
              ${days
                .map(
                  (d) => `
                <button type="button" class="btn btn-sm ${
                  d === activeDay ? 'btn-primary fw-bold shadow-xs' : 'btn-outline-secondary'
                } mess-day-select-btn position-relative" data-day="${d}">
                  ${d}
                  ${d === todayDayName ? '<span class="position-absolute top-0 start-100 translate-middle p-1 bg-danger border border-light rounded-circle"><span class="visually-hidden">Today</span></span>' : ''}
                </button>
              `
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>

      <!-- Selected Day 4 Meals Detailed Cards -->
      <div class="card border-0 shadow-sm bg-white mb-4">
        <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
          <div>
            <h5 class="fw-bold mb-0 text-dark">
              <i class="bi bi-calendar-event me-2 text-primary"></i>${currentMenu.day}'s Detailed Dining Menu
            </h5>
            <small class="text-muted">${currentMenu.day === todayDayName ? 'Serving Today in Central Dining Hall' : 'Scheduled weekly menu rotation'}</small>
          </div>
          ${currentMenu.day === todayDayName ? '<span class="badge bg-success">Today</span>' : ''}
        </div>
        <div class="card-body p-4">
          <div class="row g-3">
            <!-- Breakfast -->
            <div class="col-md-6 col-xl-3">
              <div class="p-3 border rounded h-100 bg-light">
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <span class="badge bg-warning text-dark fw-bold">BREAKFAST</span>
                  <i class="bi bi-sunrise-fill text-warning fs-5"></i>
                </div>
                <h6 class="fw-bold text-dark mb-2">${escapeHtml(currentMenu.breakfast.split(',')[0])}</h6>
                <p class="small text-muted mb-0">${escapeHtml(currentMenu.breakfast)}</p>
              </div>
            </div>

            <!-- Lunch -->
            <div class="col-md-6 col-xl-3">
              <div class="p-3 border rounded h-100 bg-light">
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <span class="badge bg-primary fw-bold">LUNCH</span>
                  <i class="bi bi-sun-fill text-primary fs-5"></i>
                </div>
                <h6 class="fw-bold text-dark mb-2">${escapeHtml(currentMenu.lunch.split(',')[0])}</h6>
                <p class="small text-muted mb-0">${escapeHtml(currentMenu.lunch)}</p>
              </div>
            </div>

            <!-- Snacks -->
            <div class="col-md-6 col-xl-3">
              <div class="p-3 border rounded h-100 bg-light">
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <span class="badge bg-secondary fw-bold">SNACKS</span>
                  <i class="bi bi-cup-hot-fill text-secondary fs-5"></i>
                </div>
                <h6 class="fw-bold text-dark mb-2">${escapeHtml(currentMenu.snacks.split(',')[0])}</h6>
                <p class="small text-muted mb-0">${escapeHtml(currentMenu.snacks)}</p>
              </div>
            </div>

            <!-- Dinner -->
            <div class="col-md-6 col-xl-3">
              <div class="p-3 border rounded h-100 bg-light">
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <span class="badge bg-dark fw-bold">DINNER</span>
                  <i class="bi bi-moon-stars-fill text-dark fs-5"></i>
                </div>
                <h6 class="fw-bold text-dark mb-2">${escapeHtml(currentMenu.dinner.split(',')[0])}</h6>
                <p class="small text-muted mb-0">${escapeHtml(currentMenu.dinner)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Two Columns: Feedback Form & Student Reviews Stream -->
      <div class="row g-4">
        <!-- Submit Meal Feedback Form -->
        <div class="col-lg-5">
          <div class="card border-0 shadow-sm bg-white h-100">
            <div class="card-header bg-white border-bottom py-3">
              <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-chat-heart text-danger me-2"></i>Rate Today's Meal & Feedback</h6>
            </div>
            <div class="card-body p-3 p-md-4">
              <form id="messFeedbackForm" novalidate>
                <div class="alert alert-danger d-none py-2 px-3 small" id="messFormAlert"></div>

                <div class="mb-3">
                  <label for="feedbackMealType" class="form-label small fw-bold text-muted mb-1">Meal Eaten</label>
                  <select class="form-select form-select-sm" id="feedbackMealType" required>
                    <option value="Breakfast">Breakfast</option>
                    <option value="Lunch" selected>Lunch</option>
                    <option value="Evening Snacks">Evening Snacks</option>
                    <option value="Dinner">Dinner</option>
                  </select>
                </div>

                <div class="mb-3">
                  <label class="form-label small fw-bold text-muted mb-1">Your Rating (1 to 5 Stars)</label>
                  <div class="d-flex gap-2 align-items-center" id="starRatingGroup">
                    <button type="button" class="btn btn-outline-warning btn-sm star-btn active" data-stars="5">★★★★★ (5/5)</button>
                    <button type="button" class="btn btn-outline-warning btn-sm star-btn" data-stars="4">★★★★☆ (4/5)</button>
                    <button type="button" class="btn btn-outline-warning btn-sm star-btn" data-stars="3">★★★☆☆ (3/5)</button>
                  </div>
                  <input type="hidden" id="selectedStarRating" value="5">
                </div>

                <div class="mb-3">
                  <label for="feedbackComment" class="form-label small fw-bold text-muted mb-1">Comments or Suggestions</label>
                  <textarea class="form-control form-control-sm" id="feedbackComment" rows="3" placeholder="Taste, hygiene, portion size, food temperature..." required></textarea>
                </div>

                <button type="submit" class="btn btn-primary btn-sm w-100 fw-semibold" id="submitMessFeedbackBtn">
                  <i class="bi bi-send-check me-1"></i>Submit Mess Feedback
                </button>
              </form>
            </div>
          </div>
        </div>

        <!-- Recent Feedback Stream -->
        <div class="col-lg-7">
          <div class="card border-0 shadow-sm bg-white h-100">
            <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
              <h6 class="fw-bold mb-0 text-dark"><i class="bi bi-stars text-warning me-2"></i>Resident Reviews (${feedbacks.length})</h6>
              <small class="text-muted">Reviewed directly by student mess committee</small>
            </div>
            <div class="card-body p-0">
              <div class="list-group list-group-flush">
                ${feedbacks
                  .slice(0, 5)
                  .map(
                    (fb) => `
                  <div class="list-group-item p-3">
                    <div class="d-flex justify-content-between align-items-center mb-1">
                      <div class="fw-bold small text-dark">${escapeHtml(fb.studentName)}</div>
                      <div class="text-warning small">${'★'.repeat(fb.rating)}${'☆'.repeat(5 - fb.rating)}</div>
                    </div>
                    <div class="d-flex align-items-center gap-2 mb-1">
                      <span class="badge bg-light text-dark border" style="font-size: 0.68rem;">${fb.meal}</span>
                      <small class="text-muted" style="font-size: 0.7rem;">${formatDate(fb.date)}</small>
                    </div>
                    <p class="small text-muted mb-0">${escapeHtml(fb.comment)}</p>
                  </div>
                `
                  )
                  .join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
