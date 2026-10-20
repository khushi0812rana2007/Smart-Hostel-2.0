/**
 * Smart Hostel Management System - Main Entry Point & Router
 * B.Tech 3rd-Semester Web Technology Live Project (200 Marks)
 */

import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

import { authService } from './services/authService';
import { dataService } from './services/dataService';
import { renderNavbar } from './components/navbar';
import { renderSidebar } from './components/sidebar';
import { openAppModal, closeAppModal } from './components/modal';

// Student Views
import { renderStudentDashboard } from './views/student/studentDashboard';
import { renderMyRoomView, showRoomDetailModal } from './views/student/myRoomView';
import { renderHostelMapView } from './views/student/hostelMapView';
import { renderFindMyRoomView } from './views/student/findMyRoomView';
import { renderLeaveManagementView, showLeaveRequestModal } from './views/student/leaveManagementView';
import { renderGatePassView } from './views/student/gatePassView';
import { renderComplaintsView, showAddComplaintModal } from './views/student/complaintsView';
import { renderFeesView, showPayFeeModal, showFeeReceiptModal } from './views/student/feesView';
import { renderMessView } from './views/student/messView';
import { renderNoticesView, showNoticeModal } from './views/student/noticesView';
import { renderRoommateCompatibilityView } from './views/student/roommateCompatibilityView';
import { renderEmergencyView, showSosModal } from './views/student/emergencyView';
import { renderMyProfileView } from './views/student/myProfileView';
import { renderVisitorsView } from './views/student/visitorsView';

// Admin Views
import { renderAdminDashboard } from './views/admin/adminDashboard';
import { renderStudentsManagementView, showAddStudentModal } from './views/admin/studentsManagementView';
import { renderHostelsRoomsView } from './views/admin/hostelsRoomsView';
import { renderSmartAllocationView } from './views/admin/smartAllocationView';
import { renderAdminComplaintsView, showUpdateComplaintModal } from './views/admin/adminComplaintsView';
import { renderComplaintHeatmapView } from './views/admin/complaintHeatmapView';
import { renderAdminLeaveView } from './views/admin/adminLeaveView';
import { renderAdminGatePassView } from './views/admin/adminGatePassView';
import { renderAdminFeesView, showCollectFeeModal } from './views/admin/adminFeesView';
import { renderAdminNoticesView, showPublishNoticeModal } from './views/admin/adminNoticesView';
import { renderAdminMessView, showEditMessModal } from './views/admin/adminMessView';
import { renderAdminVisitorsView, showLogVisitorModal } from './views/admin/adminVisitorsView';
import { renderReportsView } from './views/admin/reportsView';
import { renderVivaSchemaView } from './views/admin/vivaSchemaView';

// Application State
class AppRouter {
  private currentRoute: string = 'dashboard';
  private appContainer: HTMLElement | null = null;
  private messActiveDay: string = 'Monday';
  private mapActiveHostel: string = 'HOSTEL_BOYS_A';
  private mapActiveFloor: number = 2;
  private studentHostelFilter: string = 'ALL';
  private studentSearchQuery: string = '';
  private roomHostelFilter: string = 'ALL';
  private roomStatusFilter: string = 'ALL';
  private adminCompStatusFilter: string = 'ALL';
  private adminCompCatFilter: string = 'ALL';
  private adminLeaveFilter: string = 'ALL';
  private adminFeeFilter: string = 'ALL';
  private noticeCategoryFilter: string = 'ALL';
  private noticeSearchQuery: string = '';

  constructor() {
    this.init();
  }

  private init(): void {
    this.appContainer = document.getElementById('app');
    if (!this.appContainer) return;

    // Listen to hash changes
    window.addEventListener('hashchange', () => this.handleHashChange());

    // Setup initial hash
    const initialHash = window.location.hash.replace('#', '') || 'dashboard';
    this.currentRoute = initialHash;

    // Initial render
    this.renderLayout();
    this.bindGlobalEvents();
  }

  private handleHashChange(): void {
    const hash = window.location.hash.replace('#', '') || 'dashboard';
    this.currentRoute = hash;
    this.renderCurrentView();
    this.updateActiveNavLinks();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  private renderLayout(): void {
    if (!this.appContainer) return;

    this.appContainer.innerHTML = `
      <!-- Top Navigation -->
      <div id="navbarContainer">${renderNavbar()}</div>

      <!-- Main Layout Body -->
      <div class="d-flex flex-grow-1 position-relative" style="min-height: calc(100vh - 64px);">
        <!-- Responsive Sidebar -->
        <div id="sidebarContainer">${renderSidebar(this.currentRoute)}</div>

        <!-- Main Viewport Area -->
        <main id="mainContent" class="flex-grow-1 bg-light overflow-x-hidden p-0" style="min-height: 100%;">
          <!-- Dynamic View Injector -->
        </main>
      </div>

      <!-- Toast Notification Container -->
      <div class="toast-container position-fixed bottom-0 end-0 p-3" style="z-index: 1100;">
        <div id="appToast" class="toast align-items-center text-white bg-dark border-0 shadow" role="alert" aria-live="assertive" aria-atomic="true">
          <div class="d-flex">
            <div class="toast-body d-flex align-items-center gap-2" id="appToastBody">
              <i class="bi bi-info-circle-fill text-info"></i> Action completed successfully.
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
          </div>
        </div>
      </div>
    `;

    this.renderCurrentView();
  }

  public showToast(message: string, type: 'success' | 'danger' | 'warning' | 'info' = 'success'): void {
    const toastEl = document.getElementById('appToast');
    const toastBody = document.getElementById('appToastBody');
    if (!toastEl || !toastBody) return;

    toastEl.className = `toast align-items-center text-white bg-${type === 'danger' ? 'danger' : type === 'warning' ? 'warning text-dark' : type === 'info' ? 'info text-dark' : 'success'} border-0 shadow`;
    const icon = type === 'success' ? 'bi-check-circle-fill' : type === 'danger' ? 'bi-exclamation-octagon-fill' : 'bi-info-circle-fill';
    toastBody.innerHTML = `<i class="bi ${icon}"></i> ${message}`;

    // Use Bootstrap Toast API
    // @ts-ignore
    if (window.bootstrap && window.bootstrap.Toast) {
      // @ts-ignore
      const bsToast = new window.bootstrap.Toast(toastEl, { delay: 3500 });
      bsToast.show();
    }
  }

  private renderCurrentView(): void {
    const mainContent = document.getElementById('mainContent');
    if (!mainContent) return;

    const session = authService.getCurrentSession();
    const isStudent = session.role === 'STUDENT';

    let html = '';

    switch (this.currentRoute) {
      // Shared / Role-divergent dashboard
      case 'dashboard':
        html = isStudent ? renderStudentDashboard() : renderAdminDashboard();
        break;

      // Student Views
      case 'my-room':
        html = renderMyRoomView();
        break;

      case 'hostel-map':
        html = renderHostelMapView(this.mapActiveHostel, this.mapActiveFloor);
        break;

      case 'find-room':
        html = renderFindMyRoomView('203');
        break;

      case 'leave':
        html = renderLeaveManagementView();
        break;

      case 'gate-pass':
        html = renderGatePassView();
        break;

      case 'complaints':
        html = renderComplaintsView();
        break;

      case 'fees':
        html = renderFeesView();
        break;

      case 'mess':
        html = renderMessView(this.messActiveDay);
        break;

      case 'notices':
        html = renderNoticesView(this.noticeCategoryFilter, this.noticeSearchQuery);
        break;

      case 'compatibility':
        html = renderRoommateCompatibilityView();
        break;

      case 'emergency':
        html = renderEmergencyView();
        break;

      case 'profile':
        html = renderMyProfileView();
        break;

      case 'visitors':
        html = renderVisitorsView();
        break;

      // Admin Views
      case 'students':
        html = renderStudentsManagementView(this.studentHostelFilter, this.studentSearchQuery);
        break;

      case 'rooms':
        html = renderHostelsRoomsView(this.roomHostelFilter, this.roomStatusFilter);
        break;

      case 'smart-allocation':
        html = renderSmartAllocationView();
        break;

      case 'admin-complaints':
        html = renderAdminComplaintsView(this.adminCompStatusFilter, this.adminCompCatFilter);
        break;

      case 'complaint-heatmap':
        html = renderComplaintHeatmapView();
        break;

      case 'admin-leave':
        html = renderAdminLeaveView(this.adminLeaveFilter);
        break;

      case 'admin-gate-passes':
        html = renderAdminGatePassView();
        break;

      case 'admin-fees':
        html = renderAdminFeesView(this.adminFeeFilter);
        break;

      case 'admin-notices':
        html = renderAdminNoticesView();
        break;

      case 'admin-mess':
        html = renderAdminMessView();
        break;

      case 'admin-visitors':
        html = renderAdminVisitorsView();
        break;

      case 'reports':
        html = renderReportsView();
        break;

      case 'viva-guide':
        html = renderVivaSchemaView();
        break;

      default:
        html = isStudent ? renderStudentDashboard() : renderAdminDashboard();
        break;
    }

    mainContent.innerHTML = html;
    this.updateActiveNavLinks();
  }

  private updateActiveNavLinks(): void {
    // Update sidebar items
    const sidebarContainer = document.getElementById('sidebarContainer');
    if (sidebarContainer) {
      sidebarContainer.innerHTML = renderSidebar(this.currentRoute);
    }

    // Update navbar
    const navbarContainer = document.getElementById('navbarContainer');
    if (navbarContainer) {
      navbarContainer.innerHTML = renderNavbar();
    }
  }

  private bindGlobalEvents(): void {
    // Event delegation on document
    document.addEventListener('click', (e: MouseEvent) => {
      const target = e.target as HTMLElement;

      // 1. Role switcher toggle button
      const roleBtn = target.closest('#toggleRoleBtn, #roleToggleBtn, #switchUserQuickBtn, .role-switch-btn, .portal-switch-btn');
      if (roleBtn) {
        e.preventDefault();
        const setRole = roleBtn.getAttribute('data-set-role');
        const currentRole = authService.getCurrentSession().role;
        const newRole = setRole ? (setRole as 'STUDENT' | 'ADMIN') : (currentRole === 'STUDENT' ? 'ADMIN' : 'STUDENT');
        authService.switchRole(newRole);

        // Notify user
        this.showToast(`Switched portal to ${newRole === 'STUDENT' ? 'Student Resident' : 'Hostel Warden / Admin'} Mode`, 'info');

        // Refresh UI
        window.location.hash = '#dashboard';
        this.renderLayout();
        return;
      }

      // 2. Navigation links with hash route
      const routeLink = target.closest('.nav-link-route');
      if (routeLink) {
        const route = routeLink.getAttribute('data-route');
        if (route) {
          window.location.hash = `#${route}`;
        }
      }

      // 3. Mobile sidebar toggle
      const sidebarToggleBtn = target.closest('#sidebarToggleBtn');
      if (sidebarToggleBtn) {
        const sidebar = document.getElementById('appSidebar');
        if (sidebar) {
          sidebar.classList.toggle('d-none');
          sidebar.classList.toggle('position-fixed');
          sidebar.classList.toggle('top-0');
          sidebar.classList.toggle('start-0');
          sidebar.classList.toggle('h-100');
          sidebar.style.zIndex = '1050';
        }
      }

      // 4. Student: Open Add Complaint Modal
      if (target.closest('#openAddComplaintModalBtn')) {
        showAddComplaintModal();
      }

      // 5. Student: Upvote Complaint
      const upvoteBtn = target.closest('.upvote-complaint-btn');
      if (upvoteBtn) {
        const compId = upvoteBtn.getAttribute('data-complaint-id');
        if (compId) {
          const success = dataService.upvoteComplaint(compId);
          if (success) {
            this.showToast(`Upvoted ticket ${compId}. Warden notified of high resident impact.`);
            this.renderCurrentView();
          }
        }
      }

      // 6. Student: Open Leave Request Modal
      if (target.closest('#openLeaveModalBtn')) {
        showLeaveRequestModal();
      }

      // 7. Student: Cancel Leave Request
      const cancelLeaveBtn = target.closest('.cancel-leave-btn');
      if (cancelLeaveBtn) {
        const leaveId = cancelLeaveBtn.getAttribute('data-leave-id');
        if (leaveId && confirm('Are you sure you want to cancel this outpass application?')) {
          dataService.updateLeaveStatus(leaveId, 'REJECTED');
          this.showToast('Leave request cancelled.', 'warning');
          this.renderCurrentView();
        }
      }

      // 8. Student: Pay Fee Online Button
      const payFeeBtn = target.closest('.pay-fee-btn');
      if (payFeeBtn) {
        const paymentId = payFeeBtn.getAttribute('data-payment-id');
        if (paymentId) {
          showPayFeeModal(paymentId);
        }
      }

      // 9. Student/Admin: View Fee Receipt Modal
      const viewReceiptBtn = target.closest('.view-fee-receipt-btn, .view-admin-fee-receipt-btn');
      if (viewReceiptBtn) {
        const paymentId = viewReceiptBtn.getAttribute('data-payment-id');
        if (paymentId) {
          showFeeReceiptModal(paymentId);
        }
      }

      // 10. Student: Mess day selection
      const messDayBtn = target.closest('.mess-day-select-btn');
      if (messDayBtn) {
        const day = messDayBtn.getAttribute('data-day');
        if (day) {
          this.messActiveDay = day;
          this.renderCurrentView();
        }
      }

      // 11. Student: Mess feedback star buttons
      const starBtn = target.closest('.star-btn');
      if (starBtn) {
        const stars = starBtn.getAttribute('data-stars');
        const starInput = document.getElementById('selectedStarRating') as HTMLInputElement;
        if (starInput && stars) {
          starInput.value = stars;
          document.querySelectorAll('.star-btn').forEach((b) => b.classList.remove('active', 'btn-warning'));
          starBtn.classList.add('active');
        }
      }

      // 12. Student: Notice Category Filter
      const noticeFilterBtn = target.closest('.notice-cat-filter-btn');
      if (noticeFilterBtn) {
        const cat = noticeFilterBtn.getAttribute('data-category');
        if (cat) {
          this.noticeCategoryFilter = cat;
          this.renderCurrentView();
        }
      }

      // 13. Student: View Notice Details
      const viewNoticeBtn = target.closest('.view-notice-modal-btn');
      if (viewNoticeBtn) {
        const notId = viewNoticeBtn.getAttribute('data-notice-id');
        if (notId) {
          showNoticeModal(notId);
        }
      }

      // 14. Student: Trigger SOS Modal
      if (target.closest('.trigger-sos-btn')) {
        showSosModal();
      }

      // 15. Student: Confirm SOS Dispatch
      if (target.closest('.confirm-sos-send-btn')) {
        const loc = (document.getElementById('sosLocation') as HTMLInputElement)?.value || 'Hostel Block A';
        const type = (document.getElementById('sosEmergencyType') as HTMLSelectElement)?.value || 'Emergency';
        closeAppModal();
        this.showToast(`🚨 HIGH PRIORITY SOS BROADCASTED! Warden & Security alerted to ${loc} for ${type}.`, 'danger');
      }

      // 16. Student: Floor Map Controls
      const mapHostelBtn = target.closest('.map-hostel-btn');
      if (mapHostelBtn) {
        const hId = mapHostelBtn.getAttribute('data-hostel');
        if (hId) {
          this.mapActiveHostel = hId;
          this.renderCurrentView();
        }
      }

      const mapFloorBtn = target.closest('.map-floor-btn');
      if (mapFloorBtn) {
        const fl = mapFloorBtn.getAttribute('data-floor');
        if (fl !== null) {
          this.mapActiveFloor = parseInt(fl, 10);
          this.renderCurrentView();
        }
      }

      // 17. Map: Click on a room to inspect
      const mapRoomCard = target.closest('.map-room-card, .view-room-detail-btn');
      if (mapRoomCard) {
        const roomId = mapRoomCard.getAttribute('data-room-id');
        if (roomId) {
          showRoomDetailModal(roomId);
        }
      }

      // 18. Student: Find My Room Step Calculator
      if (target.closest('#calculateNavRouteBtn')) {
        const destInput = document.getElementById('navDestinationRoom') as HTMLSelectElement;
        const targetRoomNum = destInput ? destInput.value : '203';
        const mainContent = document.getElementById('mainContent');
        if (mainContent) {
          mainContent.innerHTML = renderFindMyRoomView(targetRoomNum);
          this.showToast(`Path calculated for Room ${targetRoomNum}.`, 'info');
        }
      }

      // 19. Student: Inspect Bed Modal
      const inspectBedBtn = target.closest('.inspect-bed-btn');
      if (inspectBedBtn) {
        const bNum = inspectBedBtn.getAttribute('data-bed-number');
        const bOcc = inspectBedBtn.getAttribute('data-occupied') === 'true';
        openAppModal({
          title: `<i class="bi bi-layout-sidebar text-primary"></i> Bed Berth #${bNum} Details`,
          body: `
            <div class="p-3 bg-light rounded text-center">
              <span class="badge ${bOcc ? 'bg-danger' : 'bg-success'} fs-6 mb-2">${bOcc ? 'Occupied Berth' : 'Vacant Available Bed'}</span>
              <h5 class="fw-bold text-dark">Bed #${bNum} • Standard Orthopedic Spring Mattress</h5>
              <p class="small text-muted mb-0">Equipped with personal wardrobe locker, reading lamp, 5A study socket, and linen drawer.</p>
            </div>
          `,
          size: 'sm',
        });
      }

      // 20. Admin: Open Add Student Modal
      if (target.closest('#openAddStudentModalBtn')) {
        showAddStudentModal();
      }

      // 21. Admin: Deallocate Student Room
      const deallocBtn = target.closest('.deallocate-student-btn');
      if (deallocBtn) {
        const sId = deallocBtn.getAttribute('data-student-id');
        if (sId && confirm(`Are you sure you want to deallocate the room for student ${sId}?`)) {
          dataService.deallocateStudent(sId);
          this.showToast(`Student ${sId} room deallocated. Bed marked vacant.`, 'warning');
          this.renderCurrentView();
        }
      }

      // 22. Admin: Student Filter Buttons
      const sFilterBtn = target.closest('.student-hostel-filter-btn');
      if (sFilterBtn) {
        const hId = sFilterBtn.getAttribute('data-hostel');
        if (hId) {
          this.studentHostelFilter = hId;
          this.renderCurrentView();
        }
      }

      // 23. Admin: Room Filter Buttons
      const rFilterBtn = target.closest('.room-status-filter-btn');
      if (rFilterBtn) {
        const st = rFilterBtn.getAttribute('data-status');
        if (st) {
          this.roomStatusFilter = st;
          this.renderCurrentView();
        }
      }

      // 24. Admin: Toggle Room Maintenance
      const toggleMaintBtn = target.closest('.toggle-maintenance-btn');
      if (toggleMaintBtn) {
        const rId = toggleMaintBtn.getAttribute('data-room-id');
        if (rId) {
          const room = dataService.getRoom(rId);
          if (room) {
            const newStatus = room.status === 'Maintenance' ? (room.currentOccupancy > 0 ? 'Partially Occupied' : 'Available') : 'Maintenance';
            dataService.updateRoomStatus(rId, newStatus);
            this.showToast(`Room ${room.roomNumber} status updated to: ${newStatus}`);
            this.renderCurrentView();
          }
        }
      }

      // 25. Admin: Confirm Smart Room Allocation
      const allocBtn = target.closest('.confirm-allocation-btn');
      if (allocBtn) {
        const sId = allocBtn.getAttribute('data-student-id');
        const hId = allocBtn.getAttribute('data-hostel-id');
        const rNum = allocBtn.getAttribute('data-room-number');
        const rId = allocBtn.getAttribute('data-room-id');
        const bedSelect = document.getElementById(`bedSelect_${rId}`) as HTMLSelectElement;
        const bedNum = bedSelect ? parseInt(bedSelect.value, 10) : 1;

        if (sId && hId && rNum) {
          const success = dataService.allocateStudent(sId, hId, rNum, bedNum);
          if (success) {
            this.showToast(`Successfully allocated Room ${rNum} (Bed #${bedNum}) to student ${sId}!`, 'success');
            this.renderCurrentView();
          }
        }
      }

      // 26. Admin: Quick Approve Leave / Reject Leave
      const quickApproveBtn = target.closest('.quick-approve-leave-btn, .admin-approve-leave-btn');
      if (quickApproveBtn) {
        const lId = quickApproveBtn.getAttribute('data-leave-id');
        if (lId) {
          const pass = dataService.approveLeaveRequest(lId);
          this.showToast(`Leave application ${lId} approved. Digital Gate Pass ${pass?.passId || ''} generated!`, 'success');
          this.renderCurrentView();
        }
      }

      const quickRejectBtn = target.closest('.quick-reject-leave-btn, .admin-reject-leave-btn');
      if (quickRejectBtn) {
        const lId = quickRejectBtn.getAttribute('data-leave-id');
        if (lId) {
          dataService.updateLeaveStatus(lId, 'REJECTED');
          this.showToast(`Leave application ${lId} rejected.`, 'warning');
          this.renderCurrentView();
        }
      }

      // 27. Admin: Gate Pass Action (Used / Returned)
      const markPassUsedBtn = target.closest('.mark-pass-used-btn');
      if (markPassUsedBtn) {
        const pId = markPassUsedBtn.getAttribute('data-pass-id');
        if (pId) {
          dataService.updateGatePassStatus(pId, 'USED');
          this.showToast(`Pass ${pId} scanned at Main Gate. Resident Departed.`, 'info');
          this.renderCurrentView();
        }
      }

      const markPassReturnedBtn = target.closest('.mark-pass-returned-btn');
      if (markPassReturnedBtn) {
        const pId = markPassReturnedBtn.getAttribute('data-pass-id');
        if (pId) {
          dataService.updateGatePassStatus(pId, 'RETURNED');
          this.showToast(`Pass ${pId} verified. Resident Return arrival registered.`, 'success');
          this.renderCurrentView();
        }
      }

      // 28. Admin: View Gate Pass QR Modal
      const viewAdminPassQrBtn = target.closest('.view-admin-pass-qr-btn');
      if (viewAdminPassQrBtn) {
        const pId = viewAdminPassQrBtn.getAttribute('data-pass-id');
        const pass = dataService.getGatePasses().find((p) => p.passId === pId);
        if (pass) {
          openAppModal({
            title: `<i class="bi bi-qr-code text-success"></i> Gate Pass ${pass.passId}`,
            body: `
              <div class="text-center p-3">
                <div class="p-3 bg-light rounded d-inline-block mb-3 border">
                  ${document.getElementById('gatePassQrContainer')?.innerHTML || '<i class="bi bi-qr-code display-1 text-dark"></i>'}
                </div>
                <h5 class="fw-bold text-dark">${pass.studentName}</h5>
                <div class="font-monospace text-primary fw-bold mb-2">${pass.passId}</div>
                <p class="small text-muted mb-0">To: <strong>${pass.destination}</strong> • Valid: <strong>${pass.validUntil}</strong></p>
                <div class="mt-2"><span class="badge bg-success">${pass.status}</span></div>
              </div>
            `,
            size: 'sm',
          });
        }
      }

      // 29. Admin: Open Update Complaint Modal
      const updateCompBtn = target.closest('.admin-update-complaint-btn');
      if (updateCompBtn) {
        const cId = updateCompBtn.getAttribute('data-complaint-id');
        if (cId) {
          showUpdateComplaintModal(cId);
        }
      }

      // 30. Admin: Save Complaint Update from Modal
      const saveCompBtn = target.closest('.save-complaint-update-btn');
      if (saveCompBtn) {
        const cId = saveCompBtn.getAttribute('data-complaint-id');
        const newStatus = (document.getElementById('complaintNewStatus') as HTMLSelectElement)?.value as any;
        const assignee = (document.getElementById('complaintAssignee') as HTMLSelectElement)?.value;
        const remarks = (document.getElementById('complaintResolutionRemarks') as HTMLTextAreaElement)?.value;

        if (cId && newStatus) {
          dataService.updateComplaintStatus(cId, newStatus, assignee, remarks);
          closeAppModal();
          this.showToast(`Work order ${cId} updated to ${newStatus}.`, 'success');
          this.renderCurrentView();
        }
      }

      // 31. Admin: Open Collect Fee Modal
      if (target.closest('#openCollectFeeModalBtn')) {
        showCollectFeeModal();
      }

      // 32. Admin: Confirm Collect Fee Button
      if (target.closest('#confirmCollectFeeBtn')) {
        const payId = (document.getElementById('collectPaymentId') as HTMLSelectElement)?.value;
        const method = (document.getElementById('collectPaymentMethod') as HTMLSelectElement)?.value;

        if (payId) {
          dataService.payFee(payId, method || 'Cash at Accounts Desk');
          closeAppModal();
          this.showToast(`Offline payment recorded. Receipt generated!`, 'success');
          this.renderCurrentView();
        }
      }

      // 33. Admin: Open Publish Notice Modal
      if (target.closest('#openPublishNoticeModalBtn')) {
        showPublishNoticeModal();
      }

      // 34. Admin: Confirm Publish Notice
      if (target.closest('#confirmPublishNoticeBtn')) {
        const title = (document.getElementById('noticeTitleInput') as HTMLInputElement)?.value;
        const cat = (document.getElementById('noticeCategorySelect') as HTMLSelectElement)?.value;
        const author = (document.getElementById('noticeAuthorInput') as HTMLInputElement)?.value;
        const content = (document.getElementById('noticeContentInput') as HTMLTextAreaElement)?.value;
        const isImportant = (document.getElementById('noticeIsImportantInput') as HTMLInputElement)?.checked;

        if (title && content) {
          dataService.addNotice({
            title,
            category: (cat as any) || 'General',
            postedBy: author || 'Hostel Warden',
            author: author || 'Hostel Warden',
            content,
            isImportant: !!isImportant,
            targetHostel: 'ALL',
          });
          closeAppModal();
          this.showToast('Circular published to student notice boards.', 'success');
          this.renderCurrentView();
        }
      }

      // 35. Admin: Delete Notice
      const deleteNoticeBtn = target.closest('.delete-notice-btn');
      if (deleteNoticeBtn) {
        const nId = deleteNoticeBtn.getAttribute('data-notice-id');
        if (nId && confirm('Delete this published circular?')) {
          dataService.deleteNotice(nId);
          this.showToast('Notice deleted.', 'warning');
          this.renderCurrentView();
        }
      }

      // 36. Admin: Edit Mess Day Button
      const editMessDayBtn = target.closest('.edit-mess-day-btn');
      if (editMessDayBtn) {
        const day = editMessDayBtn.getAttribute('data-day');
        if (day) {
          showEditMessModal(day);
        }
      }

      // 37. Admin: Save Mess Day Menu
      const saveMessBtn = target.closest('.save-mess-menu-btn');
      if (saveMessBtn) {
        const day = saveMessBtn.getAttribute('data-day');
        const b = (document.getElementById('editBreakfast') as HTMLInputElement)?.value;
        const l = (document.getElementById('editLunch') as HTMLInputElement)?.value;
        const s = (document.getElementById('editSnacks') as HTMLInputElement)?.value;
        const d = (document.getElementById('editDinner') as HTMLInputElement)?.value;

        if (day && b && l && s && d) {
          dataService.updateMessMenu(day, {
            breakfast: b,
            lunch: l,
            snacks: s,
            dinner: d,
          });
          closeAppModal();
          this.showToast(`Updated mess schedule for ${day}.`, 'success');
          this.renderCurrentView();
        }
      }

      // 38. Admin: Open Log Visitor Modal
      if (target.closest('#openLogVisitorModalBtn')) {
        showLogVisitorModal();
      }

      // 39. Admin: Confirm Log Visitor
      if (target.closest('#confirmLogVisitorBtn')) {
        const sId = (document.getElementById('visitorStudentId') as HTMLSelectElement)?.value;
        const vName = (document.getElementById('visitorName') as HTMLInputElement)?.value;
        const rel = (document.getElementById('visitorRelationship') as HTMLSelectElement)?.value;
        const phone = (document.getElementById('visitorContact') as HTMLInputElement)?.value;
        const purpose = (document.getElementById('visitorPurpose') as HTMLInputElement)?.value;

        if (sId && vName && phone) {
          dataService.addVisitor({
            studentId: sId,
            visitorName: vName,
            relationship: rel || 'Family',
            contactNumber: phone,
            purpose: purpose || 'Visit',
          });
          closeAppModal();
          this.showToast(`Visitor pass issued for ${vName}.`, 'success');
          this.renderCurrentView();
        }
      }

      // 40. Admin: Check-Out Visitor
      const checkoutVisitorBtn = target.closest('.admin-checkout-visitor-btn');
      if (checkoutVisitorBtn) {
        const vId = checkoutVisitorBtn.getAttribute('data-visitor-id');
        if (vId) {
          dataService.checkoutVisitor(vId);
          this.showToast(`Visitor ${vId} checked out. Departure logged.`, 'info');
          this.renderCurrentView();
        }
      }

      // 41. Admin: Export CSV Data
      const exportBtn = target.closest('.export-data-btn');
      if (exportBtn) {
        const type = exportBtn.getAttribute('data-type');
        if (type) {
          this.exportCsv(type);
        }
      }

      // 42. Admin: Export JSON Backup
      if (target.closest('.export-json-backup-btn')) {
        this.exportJsonBackup();
      }

      // 43. Admin: Copy MySQL DDL to clipboard
      if (target.closest('.copy-sql-btn')) {
        const sqlText = dataService.generateMySQLSchema();
        navigator.clipboard.writeText(sqlText).then(() => {
          this.showToast('MySQL DDL script copied to clipboard! Ready for MySQL Workbench / phpMyAdmin.', 'success');
        });
      }

      // 44. Print receipt action
      if (target.closest('#printReceiptBtn')) {
        window.print();
      }
    });

    // Form submit listeners
    document.addEventListener('submit', (e: SubmitEvent) => {
      const form = e.target as HTMLFormElement;

      // Add Complaint Form Submit
      if (form.id === 'newComplaintForm') {
        e.preventDefault();
        const student = dataService.getStudent(authService.getCurrentSession().studentId || 'STU-1021');
        const cat = (document.getElementById('complaintCategory') as HTMLSelectElement)?.value;
        const pri = (document.getElementById('complaintPriority') as HTMLSelectElement)?.value;
        const desc = (document.getElementById('complaintDescription') as HTMLTextAreaElement)?.value;

        if (desc && desc.trim().length >= 5) {
          const comp = dataService.addComplaint({
            studentId: student?.studentId || 'STU-1021',
            studentName: student?.name || 'Rahul Sharma',
            hostelId: student?.hostelId || 'HOSTEL_BOYS_A',
            roomNumber: student?.roomNumber || '203',
            category: cat || 'Electrical',
            priority: pri || 'Normal',
            description: desc.trim(),
          });
          closeAppModal();
          this.showToast(`Complaint registered! Ticket ID: ${comp.complaintId}`, 'success');
          this.renderCurrentView();
        }
      }

      // Request Leave Form Submit
      if (form.id === 'leaveRequestForm') {
        e.preventDefault();
        const student = dataService.getStudent(authService.getCurrentSession().studentId || 'STU-1021');
        const sDate = (document.getElementById('leaveStartDate') as HTMLInputElement)?.value;
        const eDate = (document.getElementById('leaveEndDate') as HTMLInputElement)?.value;
        const dest = (document.getElementById('leaveDestination') as HTMLInputElement)?.value;
        const emergency = (document.getElementById('leaveEmergencyContact') as HTMLInputElement)?.value;
        const reason = (document.getElementById('leaveReason') as HTMLTextAreaElement)?.value;

        if (sDate && eDate && dest && reason) {
          dataService.requestLeave({
            studentId: student?.studentId || 'STU-1021',
            studentName: student?.name || 'Rahul Sharma',
            startDate: sDate,
            endDate: eDate,
            destination: dest,
            reason: reason,
            emergencyContact: emergency || student?.parentContact || '+91 94140 12345',
          });
          closeAppModal();
          this.showToast('Outpass leave application submitted for Warden verification.', 'success');
          this.renderCurrentView();
        }
      }

      // Mess Feedback Form Submit
      if (form.id === 'messFeedbackForm') {
        e.preventDefault();
        const student = dataService.getStudent(authService.getCurrentSession().studentId || 'STU-1021');
        const meal = (document.getElementById('feedbackMealType') as HTMLSelectElement)?.value || 'Lunch';
        const rating = parseInt((document.getElementById('selectedStarRating') as HTMLInputElement)?.value || '5', 10);
        const comment = (document.getElementById('feedbackComment') as HTMLTextAreaElement)?.value || '';

        if (comment) {
          dataService.addMessFeedback({
            studentName: student?.name || 'Rahul Sharma',
            meal,
            rating,
            comment,
          });
          this.showToast('Thank you! Mess feedback recorded for Catering Committee.', 'success');
          this.renderCurrentView();
        }
      }

      // Add Student Form Submit
      if (form.id === 'addNewStudentForm') {
        e.preventDefault();
        const name = (document.getElementById('newStudentName') as HTMLInputElement)?.value;
        const email = (document.getElementById('newStudentEmail') as HTMLInputElement)?.value;
        const phone = (document.getElementById('newStudentPhone') as HTMLInputElement)?.value;
        const gender = (document.getElementById('newStudentGender') as HTMLSelectElement)?.value as any;
        const blood = (document.getElementById('newStudentBloodGroup') as HTMLSelectElement)?.value;
        const course = (document.getElementById('newStudentCourse') as HTMLSelectElement)?.value;
        const sem = parseInt((document.getElementById('newStudentSemester') as HTMLSelectElement)?.value || '3', 10);
        const hostelId = (document.getElementById('newStudentHostel') as HTMLSelectElement)?.value;
        const parentName = (document.getElementById('newStudentParentName') as HTMLInputElement)?.value;
        const parentContact = (document.getElementById('newStudentParentContact') as HTMLInputElement)?.value;
        const address = (document.getElementById('newStudentAddress') as HTMLTextAreaElement)?.value;

        if (name && email && phone) {
          const newStu = dataService.addStudent({
            name,
            email,
            phone,
            gender: gender || 'Male',
            bloodGroup: blood || 'B+',
            course: course || 'B.Tech CSE',
            semester: sem || 3,
            hostelId: hostelId || 'HOSTEL_BOYS_A',
            parentName: parentName || 'Guardian',
            parentContact: parentContact || phone,
            address: address || 'Campus Residence',
          });
          closeAppModal();
          this.showToast(`Student ${name} registered! ID: ${newStu.studentId}`, 'success');
          this.renderCurrentView();
        }
      }
    });

    // Input search listener with debounce
    document.addEventListener('input', (e: Event) => {
      const target = e.target as HTMLInputElement;

      if (target.id === 'studentTableSearch') {
        this.studentSearchQuery = target.value;
        const mainContent = document.getElementById('mainContent');
        if (mainContent && this.currentRoute === 'students') {
          mainContent.innerHTML = renderStudentsManagementView(this.studentHostelFilter, this.studentSearchQuery);
          // refocus
          const searchBox = document.getElementById('studentTableSearch') as HTMLInputElement;
          if (searchBox) {
            searchBox.focus();
            searchBox.setSelectionRange(this.studentSearchQuery.length, this.studentSearchQuery.length);
          }
        }
      }

      if (target.id === 'noticeSearchInput') {
        this.noticeSearchQuery = target.value;
        const mainContent = document.getElementById('mainContent');
        if (mainContent && this.currentRoute === 'notices') {
          mainContent.innerHTML = renderNoticesView(this.noticeCategoryFilter, this.noticeSearchQuery);
          const searchBox = document.getElementById('noticeSearchInput') as HTMLInputElement;
          if (searchBox) {
            searchBox.focus();
            searchBox.setSelectionRange(this.noticeSearchQuery.length, this.noticeSearchQuery.length);
          }
        }
      }
    });

    // Select change listeners
    document.addEventListener('change', (e: Event) => {
      const target = e.target as HTMLSelectElement;

      // Smart Allocation Candidate Selector
      if (target.id === 'smartAllocStudentSelect') {
        const selectedId = target.value;
        const mainContent = document.getElementById('mainContent');
        if (mainContent) {
          mainContent.innerHTML = renderSmartAllocationView(selectedId);
        }
      }

      // Roommate Compatibility target comparison selector
      if (target.id === 'compareTargetSelect') {
        const targetId = target.value;
        const mainContent = document.getElementById('mainContent');
        if (mainContent) {
          mainContent.innerHTML = renderRoommateCompatibilityView(targetId);
        }
      }

      // Admin Rooms Hostel dropdown
      if (target.id === 'adminRoomHostelSelect') {
        this.roomHostelFilter = target.value;
        this.renderCurrentView();
      }

      // Admin Complaints Category dropdown
      if (target.id === 'adminComplaintCatSelect') {
        this.adminCompCatFilter = target.value;
        this.renderCurrentView();
      }
    });
  }

  // Export functions
  private exportCsv(type: string): void {
    let csvContent = '';
    let filename = `hostel_${type}_${new Date().toISOString().slice(0, 10)}.csv`;

    if (type === 'students') {
      const students = dataService.getStudents();
      csvContent = 'StudentID,Name,Email,Phone,Gender,BloodGroup,Course,Semester,Hostel,Room,Bed,Status\n';
      students.forEach((s) => {
        csvContent += `"${s.studentId}","${s.name}","${s.email}","${s.phone}","${s.gender}","${s.bloodGroup}","${s.course}",${s.semester},"${s.hostelId}","${s.roomNumber || ''}","${s.bedNumber || ''}","${s.status}"\n`;
      });
    } else if (type === 'rooms') {
      const rooms = dataService.getRooms();
      csvContent = 'RoomID,Hostel,RoomNumber,Floor,Wing,RoomType,Capacity,Occupancy,Status\n';
      rooms.forEach((r) => {
        csvContent += `"${r.roomId}","${r.hostelId}","${r.roomNumber}",${r.floor},"${r.wing}","${r.roomType}",${r.capacity},${r.currentOccupancy},"${r.status}"\n`;
      });
    } else if (type === 'complaints') {
      const complaints = dataService.getComplaints();
      csvContent = 'ComplaintID,StudentName,StudentID,RoomNumber,Category,Priority,Description,Date,Status,AssignedTo\n';
      complaints.forEach((c) => {
        csvContent += `"${c.complaintId}","${c.studentName}","${c.studentId}","${c.roomNumber}","${c.category}","${c.priority}","${c.description.replace(/"/g, '""')}","${c.date}","${c.status}","${c.assignedTo || ''}"\n`;
      });
    } else if (type === 'fees') {
      const fees = dataService.getFeePayments();
      csvContent = 'PaymentID,StudentID,Description,Amount,DueDate,PaidDate,PaymentMethod,TransactionRef,Status\n';
      fees.forEach((f) => {
        csvContent += `"${f.paymentId}","${f.studentId}","${f.description}",${f.amount},"${f.dueDate}","${f.paidDate || ''}","${f.paymentMethod || ''}","${f.transactionId || ''}","${f.status}"\n`;
      });
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    this.showToast(`Exported ${type.toUpperCase()} data to CSV.`, 'success');
  }

  private exportJsonBackup(): void {
    const data = {
      timestamp: new Date().toISOString(),
      hostels: dataService.getHostels(),
      rooms: dataService.getRooms(),
      students: dataService.getStudents(),
      complaints: dataService.getComplaints(),
      gatePasses: dataService.getGatePasses(),
      leaveRequests: dataService.getLeaveRequests(),
      feePayments: dataService.getFeePayments(),
      messMenu: dataService.getMessMenu(),
      messFeedback: dataService.getMessFeedback(),
      visitors: dataService.getVisitors(),
      notices: dataService.getNotices(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `smart_hostel_db_dump_${new Date().toISOString().slice(0, 10)}.json`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    this.showToast('Complete hostel database backup downloaded as JSON.', 'success');
  }
}

// Instantiate application router on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  new AppRouter();
});

// If DOM is already ready
if (document.readyState === 'complete' || document.readyState === 'interactive') {
  new AppRouter();
}
