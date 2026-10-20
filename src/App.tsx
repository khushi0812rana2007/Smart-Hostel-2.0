import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  BedDouble,
  MapPin,
  ClipboardList,
  AlertCircle,
  CreditCard,
  Utensils,
  HeartHandshake,
  PhoneCall,
  Users,
  Layers,
  Cpu,
  ShieldCheck,
  Database,
  Search,
  CheckCircle2,
  Clock,
  QrCode,
  Filter,
  Download,
  Plus,
  Send,
  Sparkles,
  Building,
  BarChart3,
  X,
  UserCheck,
  Star,
  Copy,
  Printer,
  ChevronRight,
  UserPlus
} from 'lucide-react';
import { dataService } from './services/dataService';
import { authService } from './services/authService';
import {
  Student,
  Complaint,
  GatePass,
  LeaveRequest,
  FeePayment,
  Room,
  Hostel,
  UserSession,
  ComplaintCategory,
  ComplaintPriority,
  Notice,
  MessFeedback,
  Visitor,
  StudentNotification,
} from './types';
import { notificationService } from './services/notificationService';
import { ThemeProvider, useTheme } from './components/ThemeContext';
import { TopNav } from './components/TopNav';
import { Sidebar } from './components/Sidebar';
import { HostelMap2D } from './components/HostelMap2D';
import { StudentDashboard } from './components/StudentDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { MyRoomView } from './components/MyRoomView';
import { RoomAllocationWizard } from './components/RoomAllocationWizard';
import { DigitalGatePassModal } from './components/DigitalGatePassModal';
import { ComplaintTimeline } from './components/ComplaintTimeline';
import ComplaintHeatmap from './components/ComplaintHeatmap';
import { FindMyRoomModal } from './components/FindMyRoomModal';
import { ComplaintModal } from './components/ComplaintModal';
import { BottomNav } from './components/BottomNav';
import { LoginPage } from './components/LoginPage';
import { AutomatedAlertBanner } from './components/AutomatedAlertBanner';
import { WardenRoomsDirectory } from './components/WardenRoomsDirectory';

export function AppContent() {
  // Authentication & Navigation State
  const [session, setSession] = useState<UserSession | null>(authService.getCurrentSession());
  const [portal, setPortal] = useState<'student' | 'admin'>(session?.role === 'ADMIN' ? 'admin' : 'student');
  const [activeTab, setActiveTab] = useState<string>(
    session ? (session.role === 'ADMIN' ? 'admin-dashboard' : 'dashboard') : 'login'
  );
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' | 'warning' } | null>(null);
  const [highlightedRoomNumber, setHighlightedRoomNumber] = useState<string | null>(null);

  // Data State
  const [students, setStudents] = useState<Student[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [hostels, setHostels] = useState<Hostel[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [gatePasses, setGatePasses] = useState<GatePass[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [fees, setFees] = useState<FeePayment[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [activityLogs, setActivityLogs] = useState<Array<{ id: string; title: string; desc: string; time: string; type?: string }>>([]);
  const [notifications, setNotifications] = useState<StudentNotification[]>([]);

  // Modals state
  const [showComplaintModal, setShowComplaintModal] = useState<boolean>(false);
  const [showFindMyRoomModal, setShowFindMyRoomModal] = useState<boolean>(false);
  const [showGatePassModal, setShowGatePassModal] = useState<boolean>(false);
  const [showPayModal, setShowPayModal] = useState<boolean>(false);
  const [selectedFee, setSelectedFee] = useState<FeePayment | null>(null);
  const [activeGatePassForModal, setActiveGatePassForModal] = useState<GatePass | null>(null);
  const [showNewNoticeModal, setShowNewNoticeModal] = useState<boolean>(false);

  // New Complaint Form State
  const [compTitle, setCompTitle] = useState('');
  const [compCategory, setCompCategory] = useState<ComplaintCategory>('Electrical');
  const [compPriority, setCompPriority] = useState<ComplaintPriority>('Medium');
  const [compDesc, setCompDesc] = useState('');
  const [compRoomNumber, setCompRoomNumber] = useState('302');

  // New Gate Pass / Leave Form State
  const [gpDestination, setGpDestination] = useState('');
  const [gpReason, setGpReason] = useState('');
  const [gpStartDate, setGpStartDate] = useState('2026-09-23');
  const [gpEndDate, setGpEndDate] = useState('2026-09-24');

  // Mess Rating State
  const [messRating, setMessRating] = useState<number>(4);
  const [messComment, setMessComment] = useState<string>('');

  // New Notice Form State
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeCategory, setNoticeCategory] = useState<'General' | 'Academic' | 'Hostel' | 'Maintenance' | 'Mess' | 'Emergency' | 'Events'>('Hostel');
  const [noticeContent, setNoticeContent] = useState('');

  // Copy Feedback State
  const [copiedSql, setCopiedSql] = useState<boolean>(false);

  // Strict Role Protected Route Sets
  const STUDENT_ALLOWED_TABS = React.useMemo(
    () =>
      new Set([
        'dashboard',
        'map',
        'room',
        'roommate',
        'complaints',
        'leave',
        'fees',
        'mess',
        'notices',
        'emergency',
      ]),
    []
  );

  const WARDEN_ALLOWED_TABS = React.useMemo(
    () =>
      new Set([
        'admin-dashboard',
        'map',
        'rooms',
        'allocation',
        'admin-complaints',
        'admin-leaves',
        'fees',
        'mess',
        'notices',
        'students',
        'complaint-heatmap',
        'visitors',
        'gate-log',
        'viva-schema',
      ]),
    []
  );

  // Load and subscribe to real-time data & auth state
  useEffect(() => {
    loadData();

    // Check automated alerts immediately for current session on load
    const initialSession = authService.getCurrentSession();
    if (initialSession?.role === 'STUDENT' && initialSession.studentId) {
      notificationService.checkAutomatedAlerts(initialSession.studentId);
      setNotifications(notificationService.getNotifications(initialSession.studentId));
    }

    const unsubscribeAuth = authService.subscribe((newSession) => {
      setSession(newSession);
      if (newSession) {
        const newPortal = newSession.role === 'ADMIN' ? 'admin' : 'student';
        setPortal(newPortal);
        const nextTab = newPortal === 'admin' ? 'admin-dashboard' : 'dashboard';
        setActiveTab(nextTab);
        window.location.hash = nextTab;

        if (newSession.role === 'STUDENT' && newSession.studentId) {
          notificationService.checkAutomatedAlerts(newSession.studentId);
          setNotifications(notificationService.getNotifications(newSession.studentId));
        }
      } else {
        window.location.hash = 'login';
      }
    });

    const unsubscribeNotifs = notificationService.subscribe(() => {
      const sid = authService.getCurrentSession()?.studentId || 'STU-1021';
      setNotifications(notificationService.getNotifications(sid));
    });

    // Real-time automated alert daemon: re-check fee dues and curfew pass expiry every 30 seconds
    const alertInterval = setInterval(() => {
      const curr = authService.getCurrentSession();
      if (curr?.role === 'STUDENT' && curr.studentId) {
        notificationService.checkAutomatedAlerts(curr.studentId);
      }
    }, 30000);

    return () => {
      unsubscribeAuth();
      unsubscribeNotifs();
      clearInterval(alertInterval);
    };
  }, []);

  // Synchronize route with hash & enforce route protection
  useEffect(() => {
    const syncRouteFromHash = () => {
      const hash = window.location.hash.replace('#', '').trim();
      const currentSession = authService.getCurrentSession();
      if (!currentSession) {
        if (hash !== 'login') {
          window.location.hash = 'login';
        }
        return;
      }

      if (!hash || hash === 'login') {
        const homeTab = currentSession.role === 'ADMIN' ? 'admin-dashboard' : 'dashboard';
        setActiveTab(homeTab);
        window.location.hash = homeTab;
        return;
      }

      if (currentSession.role === 'STUDENT') {
        if (!STUDENT_ALLOWED_TABS.has(hash)) {
          showToast('Access Denied: Warden management routes are restricted to administrative staff.', 'warning');
          setActiveTab('dashboard');
          window.location.hash = 'dashboard';
        } else {
          setActiveTab(hash);
        }
      } else if (currentSession.role === 'ADMIN') {
        if (!WARDEN_ALLOWED_TABS.has(hash)) {
          showToast('Access Denied: Student residential quarters are restricted to student residents.', 'warning');
          setActiveTab('admin-dashboard');
          window.location.hash = 'admin-dashboard';
        } else {
          setActiveTab(hash);
        }
      }
    };

    window.addEventListener('hashchange', syncRouteFromHash);
    syncRouteFromHash();
    return () => window.removeEventListener('hashchange', syncRouteFromHash);
  }, [session, STUDENT_ALLOWED_TABS, WARDEN_ALLOWED_TABS]);

  const loadData = () => {
    setStudents(dataService.getStudents());
    setRooms(dataService.getRooms());
    setHostels(dataService.getHostels());
    setComplaints(dataService.getComplaints());
    setGatePasses(dataService.getGatePasses());
    setLeaveRequests(dataService.getLeaveRequests());
    setFees(dataService.getFeePayments());
    setNotices(dataService.getNotices());
    setVisitors(dataService.getVisitors());
    setActivityLogs(
      dataService.getActivityLogs().map((a) => ({
        id: a.id,
        title: a.title,
        desc: a.description,
        time: a.timestamp,
        type: a.badgeClass,
      }))
    );

    const currentStudentId = authService.getCurrentSession()?.studentId || 'STU-1021';
    notificationService.checkAutomatedAlerts(currentStudentId);
    setNotifications(notificationService.getNotifications(currentStudentId));
  };

  const showToast = (text: string, type: 'success' | 'info' | 'warning' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Route-guarded Tab Selector
  const handleSelectTab = (tab: string) => {
    const currentSession = authService.getCurrentSession();
    if (!currentSession) {
      window.location.hash = 'login';
      return;
    }
    if (currentSession.role === 'STUDENT') {
      if (!STUDENT_ALLOWED_TABS.has(tab)) {
        showToast('Access Denied: Warden management routes are restricted to administrative staff.', 'warning');
        setActiveTab('dashboard');
        window.location.hash = 'dashboard';
        return;
      }
    } else if (currentSession.role === 'ADMIN') {
      if (!WARDEN_ALLOWED_TABS.has(tab)) {
        showToast('Access Denied: Student residential quarters are restricted to student residents.', 'warning');
        setActiveTab('admin-dashboard');
        window.location.hash = 'admin-dashboard';
        return;
      }
    }
    setActiveTab(tab);
    window.location.hash = tab;
  };

  // Authentication Handlers
  const handleLoginSuccess = (newSession: UserSession) => {
    setSession(newSession);
    const newPortal = newSession.role === 'ADMIN' ? 'admin' : 'student';
    setPortal(newPortal);
    const targetTab = newPortal === 'admin' ? 'admin-dashboard' : 'dashboard';
    setActiveTab(targetTab);
    window.location.hash = targetTab;
    showToast(
      newPortal === 'admin'
        ? 'Authenticated as Chief Hostel Warden'
        : `Authenticated as ${newSession.name}`,
      'success'
    );
  };

  const handleLogout = () => {
    authService.logout();
    setSession(null);
    window.location.hash = 'login';
    showToast('Signed out of campus residential session.', 'info');
  };

  // Handle Highlight on Map (Wayfinding)
  const handleHighlightOnMap = (roomNumber: string, floor: number, hostelId: string) => {
    setActiveTab('map');
    setHighlightedRoomNumber(roomNumber);
    const hostelObj = hostels.find((h) => h.id === hostelId);
    showToast(`Navigated to ${hostelObj?.name || hostelId} Floor ${floor}, highlighting Room ${roomNumber}`, 'info');
  };

  // Handle Submit Complaint from modern modal
  const handleCreateComplaintFromModal = (data: {
    roomNumber: string;
    title: string;
    category: ComplaintCategory;
    priority: ComplaintPriority;
    description: string;
    imageAttached?: string;
  }) => {
    if (!session) return;
    dataService.submitComplaint({
      studentId: session.studentId || 'STU-2023-014',
      studentName: session.name,
      hostelId: 'HOSTEL_A',
      roomNumber: data.roomNumber,
      category: data.category,
      description: data.title ? `${data.title}: ${data.description}` : data.description,
      priority: data.priority,
    });
    loadData();
    setShowComplaintModal(false);
    showToast('Maintenance ticket logged! Lifecycle tracking initiated.', 'success');
  };

  // Handle Submit Complaint
  const handleCreateComplaint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !compDesc) return;
    dataService.submitComplaint({
      studentId: session.studentId || 'STU-2023-014',
      studentName: session.name,
      hostelId: 'HOSTEL_A',
      roomNumber: compRoomNumber,
      category: compCategory,
      description: compTitle ? `${compTitle}: ${compDesc}` : compDesc,
      priority: compPriority,
    });
    loadData();
    setShowComplaintModal(false);
    setCompTitle('');
    setCompDesc('');
    showToast('Maintenance ticket logged! Lifecycle tracking initiated.', 'success');
  };

  // Handle Submit Leave Request / Outpass
  const handleCreateLeaveRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !gpReason || !gpDestination) return;
    dataService.applyLeave({
      studentId: session.studentId || 'STU-2023-014',
      studentName: session.name,
      roomNumber: '302',
      startDate: gpStartDate,
      endDate: gpEndDate,
      reason: gpReason,
      destination: gpDestination,
      emergencyContact: '9876543210',
    });
    loadData();
    setShowGatePassModal(false);
    setGpReason('');
    setGpDestination('');
    showToast('Outpass request submitted for Warden approval.', 'success');
  };

  // Handle Pay Fee
  const handlePayFee = (feeId: string) => {
    dataService.payFee(feeId, 'UPI Instant Transfer');
    const sid = session?.studentId || 'STU-1021';
    notificationService.checkAutomatedAlerts(sid);
    loadData();
    setShowPayModal(false);
    showToast('Payment successful! Room fee dues cleared & digital receipt generated.', 'success');
  };

  // Handle Allocation from Wizard
  const handleConfirmAllocation = (studentId: string, roomId: string, bedNumber: number) => {
    const targetRoom = rooms.find((r) => r.roomId === roomId);
    if (targetRoom) {
      const result = dataService.allocateRoom(studentId, targetRoom.hostelId, targetRoom.roomNumber, bedNumber);
      if (result.success) {
        loadData();
        showToast(`Berth successfully assigned to student ${studentId}!`, 'success');
        setActiveTab('rooms');
      } else {
        showToast(result.message || 'Allocation failed.', 'warning');
      }
    } else {
      showToast('Selected room not found.', 'warning');
    }
  };

  // Handle Review Leave (Warden)
  const handleReviewLeave = (leaveId: string, approved: boolean) => {
    if (!session) return;
    const statusStr: 'APPROVED' | 'REJECTED' = approved ? 'APPROVED' : 'REJECTED';
    dataService.reviewLeaveRequest(leaveId, statusStr, approved ? 'Approved by Warden' : 'Leave request denied', session.name);
    loadData();
    showToast(approved ? 'Leave approved and digital gate pass generated!' : 'Leave request rejected.', approved ? 'success' : 'warning');
  };

  // Handle Update Complaint Status (Warden)
  const handleUpdateComplaintStatus = (complaintId: string, newStatus: any) => {
    dataService.updateComplaintStatus(complaintId, newStatus, 'Status updated via Warden Operations');
    loadData();
    showToast(`Ticket status advanced to ${newStatus}.`, 'info');
  };

  // Handle Submit Mess Feedback
  const handleSubmitMessFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    dataService.submitMessFeedback({
      studentId: session.studentId || 'STU-2023-014',
      studentName: session.name,
      meal: 'Lunch',
      rating: messRating,
      comment: messComment || 'Balanced and hygienic meal',
    });
    loadData();
    setMessComment('');
    showToast('Mess feedback submitted! Thank you.', 'success');
  };

  // Handle Add Notice (Admin)
  const handleAddNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle || !noticeContent) return;
    dataService.addNotice({
      title: noticeTitle,
      category: noticeCategory,
      content: noticeContent,
      isImportant: true,
      postedBy: 'Chief Warden Office',
    });
    loadData();
    setShowNewNoticeModal(false);
    setNoticeTitle('');
    setNoticeContent('');
    showToast('Circular published to digital notice board!', 'success');
  };

  // Breadcrumbs Generator
  const getBreadcrumbs = () => {
    const tabMap: Record<string, string> = {
      dashboard: 'My Dashboard',
      'admin-dashboard': 'Warden Command Center',
      map: 'Interactive 2D Floor Plan',
      room: 'My Room & Roommates',
      leave: 'Leave & Digital Gate Pass',
      complaints: 'Maintenance Grievances',
      fees: 'Hostel Fees & Receipts',
      mess: 'Mess Menu & Ratings',
      roommate: 'Roommate Matcher',
      emergency: '24x7 Emergency SOS',
      students: 'Student Directory',
      rooms: 'Rooms Directory',
      allocation: 'Smart Allocation Engine',
      'admin-complaints': 'Complaints Desk',
      'admin-leaves': 'Gate Pass Approvals',
      'complaint-heatmap': 'Complaint Spatial Heatmap',
      visitors: 'Visitors Register',
      'gate-log': 'Security Gate Logs',
      'viva-schema': 'Viva 3NF Relational Schema',
      notices: 'Campus Circulars',
    };
    return [tabMap[activeTab] || 'Overview'];
  };

  // SQL Schema for Viva
  const sqlDdl = `-- 1. Students Entity Table (Primary Key: student_id)
CREATE TABLE students (
    student_id VARCHAR(20) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(15) NOT NULL,
    gender ENUM('Male', 'Female', 'Other') NOT NULL,
    course VARCHAR(50) NOT NULL,
    semester INT NOT NULL,
    hostel_id VARCHAR(20) NOT NULL,
    room_number VARCHAR(10),
    bed_number INT,
    status ENUM('Active', 'Alumni', 'Suspended') DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_hostel_room (hostel_id, room_number)
);

-- 2. Rooms Entity Table (Primary Key: room_id, Foreign Key: hostel_id)
CREATE TABLE rooms (
    room_id VARCHAR(20) PRIMARY KEY,
    hostel_id VARCHAR(20) NOT NULL,
    room_number VARCHAR(10) NOT NULL,
    floor INT NOT NULL,
    room_type ENUM('Single', 'Double', 'Triple') NOT NULL,
    capacity INT DEFAULT 2,
    current_occupancy INT DEFAULT 0,
    status ENUM('Available', 'Partially Occupied', 'Fully Occupied', 'Maintenance') DEFAULT 'Available',
    base_fee DECIMAL(10,2) NOT NULL,
    INDEX idx_floor (hostel_id, floor)
);

-- 3. Gate Passes / Outpass Table (Foreign Key: student_id)
CREATE TABLE gate_passes (
    pass_id VARCHAR(20) PRIMARY KEY,
    student_id VARCHAR(20) NOT NULL,
    leave_type ENUM('Home Visit', 'Day Outing', 'Emergency', 'Academic') NOT NULL,
    destination VARCHAR(100) NOT NULL,
    valid_from DATETIME NOT NULL,
    valid_to DATETIME NOT NULL,
    qr_data TEXT NOT NULL,
    status ENUM('ACTIVE', 'USED', 'EXPIRED') DEFAULT 'ACTIVE',
    approved_by VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE
);

-- 4. Maintenance Grievances Table (Foreign Key: student_id, room_id)
CREATE TABLE complaints (
    complaint_id VARCHAR(20) PRIMARY KEY,
    student_id VARCHAR(20) NOT NULL,
    hostel_id VARCHAR(20) NOT NULL,
    room_number VARCHAR(10) NOT NULL,
    category ENUM('Electrical', 'Plumbing', 'Cleaning', 'Internet', 'Furniture') NOT NULL,
    priority ENUM('Low', 'Medium', 'High', 'Urgent') DEFAULT 'Medium',
    status ENUM('SUBMITTED', 'UNDER REVIEW', 'ASSIGNED', 'IN PROGRESS', 'RESOLVED') DEFAULT 'SUBMITTED',
    description TEXT NOT NULL,
    assigned_technician VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE
);`;

  // If user is unauthenticated, render university login entry page
  if (!session) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#070a12] text-slate-900 dark:text-slate-100 transition-colors">
        {toastMessage && (
          <div className="fixed top-4 right-4 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
            <div
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl shadow-lg border text-xs font-semibold ${
                toastMessage.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800'
                  : toastMessage.type === 'warning'
                  ? 'bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-200 border-amber-200 dark:border-amber-800'
                  : 'bg-teal-50 dark:bg-teal-950 text-teal-800 dark:text-teal-200 border-teal-200 dark:border-teal-800'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{toastMessage.text}</span>
              <button
                onClick={() => setToastMessage(null)}
                className="p-1 hover:opacity-70 ml-2"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
        <LoginPage onLoginSuccess={handleLoginSuccess} />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-[#090d16] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          <div
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl shadow-lg border text-xs font-semibold ${
              toastMessage.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800'
                : toastMessage.type === 'warning'
                ? 'bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-200 border-amber-200 dark:border-amber-800'
                : 'bg-teal-50 dark:bg-teal-950 text-teal-800 dark:text-teal-200 border-teal-200 dark:border-teal-800'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toastMessage.text}</span>
            <button
              onClick={() => setToastMessage(null)}
              className="p-1 hover:opacity-70 ml-2"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Modern Collapsible Sidebar (Scoped by authenticated role) */}
      <Sidebar
        portal={portal}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        session={session}
        onLogout={handleLogout}
        onOpenFindMyRoom={() => setShowFindMyRoomModal(true)}
      />

      {/* Main Workspace Canvas */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navbar */}
        <TopNav
          breadcrumbs={getBreadcrumbs()}
          session={session}
          portal={portal}
          onLogout={handleLogout}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          activityLogs={activityLogs}
          onSearchSelect={(tab) => {
            handleSelectTab(tab);
          }}
          notifications={notifications}
          onPayFee={(feeId) => {
            const f = fees.find((item) => item.feeId === feeId);
            if (f) {
              setSelectedFee(f);
              setShowPayModal(true);
            } else {
              handleSelectTab('fees');
            }
          }}
          onViewGatePass={(passId) => {
            const pass = passId ? gatePasses.find((p) => p.passId === passId) : (gatePasses.find((p) => p.status === 'ACTIVE') || gatePasses[0]);
            if (pass) {
              setActiveGatePassForModal(pass);
            } else {
              handleSelectTab('leave');
            }
          }}
          onRefreshNotifications={() => {
            const sid = session?.studentId || 'STU-1021';
            notificationService.checkAutomatedAlerts(sid);
            setNotifications(notificationService.getNotifications(sid));
          }}
        />

        {/* Viewport Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8">
          <div className="max-w-7xl mx-auto">
            {/* VIEW: Student Dashboard */}
            {session.role === 'STUDENT' && activeTab === 'dashboard' && (
              <StudentDashboard
                session={session}
                complaints={complaints}
                leaves={leaveRequests}
                fees={fees}
                gatePasses={gatePasses}
                notices={notices}
                rooms={rooms}
                activityLogs={activityLogs}
                onNavigate={handleSelectTab}
                onOpenComplaintModal={() => setShowComplaintModal(true)}
                onOpenApplyLeaveModal={() => setShowGatePassModal(true)}
                onViewGatePass={(pass) => setActiveGatePassForModal(pass)}
                onOpenFindMyRoom={() => setShowFindMyRoomModal(true)}
                notifications={notifications}
                onPayFee={(feeId) => {
                  const f = fees.find((item) => item.feeId === feeId);
                  if (f) {
                    setSelectedFee(f);
                    setShowPayModal(true);
                  } else {
                    handleSelectTab('fees');
                  }
                }}
              />
            )}

            {/* VIEW: Admin Dashboard */}
            {session.role === 'ADMIN' && activeTab === 'admin-dashboard' && (
              <AdminDashboard
                students={students}
                rooms={rooms}
                complaints={complaints}
                leaves={leaveRequests}
                hostels={hostels}
                onNavigate={handleSelectTab}
                onOpenAllocation={() => handleSelectTab('allocation')}
                onReviewLeave={handleReviewLeave}
                onUpdateComplaintStatus={handleUpdateComplaintStatus}
              />
            )}

            {/* VIEW: Signature Feature — Interactive 2D Hostel Map */}
            {activeTab === 'map' && (
              <HostelMap2D
                rooms={rooms}
                hostels={hostels}
                students={students}
                complaints={complaints}
                currentUserRoom={session.role === 'STUDENT' ? '203' : undefined}
                highlightedRoomNumber={highlightedRoomNumber}
                portal={portal}
                onAllocateBed={(room) => {
                  if (session.role === 'ADMIN') {
                    handleSelectTab('allocation');
                  }
                }}
                onReportIssue={(roomNum) => {
                  setCompRoomNumber(roomNum);
                  setShowComplaintModal(true);
                }}
              />
            )}

            {/* VIEW: Personalized My Room */}
            {session.role === 'STUDENT' && activeTab === 'room' && (
              <MyRoomView
                session={session}
                room={rooms.find((r) => r.roomNumber === '203') || rooms.find((r) => r.roomNumber === '302')}
                roommates={students.filter((s) => s.roomNumber === '203')}
                complaints={complaints}
                onOpenMap={() => setActiveTab('map')}
                onReportIssue={(roomNum) => {
                  setCompRoomNumber(roomNum);
                  setShowComplaintModal(true);
                }}
                onOpenRoommateQuiz={() => setActiveTab('roommate')}
                onOpenFindMyRoom={() => setShowFindMyRoomModal(true)}
              />
            )}

            {/* VIEW: Smart Room Allocation Guided Wizard */}
            {session.role === 'ADMIN' && activeTab === 'allocation' && (
              <RoomAllocationWizard
                students={students}
                rooms={rooms}
                hostels={hostels}
                onConfirmAllocation={handleConfirmAllocation}
                onCancel={() => handleSelectTab('rooms')}
              />
            )}

            {/* VIEW: Complaint Spatial Heatmap */}
            {session.role === 'ADMIN' && activeTab === 'complaint-heatmap' && (
              <ComplaintHeatmap
                complaints={complaints}
                rooms={rooms}
                onRefresh={loadData}
              />
            )}

            {/* VIEW: Leave & Gate Pass (Student) */}
            {session.role === 'STUDENT' && activeTab === 'leave' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      Digital Gate Pass & Outpass Clearance
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Apply for home leave, emergency outpass, or track authorized gate barcodes
                    </p>
                  </div>
                  <button
                    onClick={() => setShowGatePassModal(true)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-xs font-semibold shadow-xs transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Apply for Leave</span>
                  </button>
                </div>

                {/* Automated Gate Pass Curfew Alert Banner */}
                <AutomatedAlertBanner
                  notifications={notifications.filter((n) => n.type === 'GATE_PASS_EXPIRING' || n.type === 'GATE_PASS_EXPIRED')}
                  onNavigate={handleSelectTab}
                  onViewGatePass={() => {
                    const active = gatePasses.find((p) => p.status === 'ACTIVE') || gatePasses[0];
                    if (active) setActiveGatePassForModal(active);
                  }}
                />

                {/* Active Gate Passes Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {gatePasses.slice(0, 4).map((pass) => {
                    const timeInfo = pass.status === 'ACTIVE' ? notificationService.calculateTimeRemaining(pass.validTo) : null;
                    const isExpiringSoon = timeInfo && !timeInfo.isExpired && timeInfo.totalMinutes <= 24 * 60;

                    return (
                      <div
                        key={pass.passId}
                        className={`bg-white dark:bg-slate-900 rounded-2xl p-5 border shadow-sm flex flex-col justify-between transition-all ${
                          timeInfo?.isExpired
                            ? 'border-rose-400/50 dark:border-rose-800/60 ring-1 ring-rose-500/20'
                            : isExpiringSoon
                            ? 'border-amber-400/50 dark:border-amber-800/60 ring-1 ring-amber-500/20'
                            : 'border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
                            <span className="text-xs font-mono font-bold text-teal-600 dark:text-teal-400">
                              {pass.passId}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {timeInfo?.isExpired ? (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 font-mono animate-pulse">
                                  🛑 CURFEW EXPIRED
                                </span>
                              ) : isExpiringSoon ? (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 font-mono">
                                  ⏰ {timeInfo.text}
                                </span>
                              ) : null}
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-mono">
                                {pass.status}
                              </span>
                            </div>
                          </div>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                            {pass.studentName} ({pass.passType})
                          </h4>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 space-y-1">
                            <div>Destination: {pass.destination || 'Home Residence'}</div>
                            <div>Valid: {pass.validFrom} to <strong className="text-slate-700 dark:text-slate-200">{pass.validTo}</strong></div>
                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                          <span className="text-[11px] text-slate-400 font-mono">Scan at Gate</span>
                          <button
                            onClick={() => setActiveGatePassForModal(pass)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 dark:bg-teal-950/60 dark:hover:bg-teal-900 text-teal-700 dark:text-teal-300 text-xs font-semibold transition-colors"
                          >
                            <QrCode className="w-3.5 h-3.5" />
                            <span>View QR Code</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* VIEW: Complaints Desk (Student) */}
            {activeTab === 'complaints' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      Maintenance Grievance Desk
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Log maintenance requests and monitor technicians across the 5-stage resolution lifecycle
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setCompRoomNumber('302');
                      setShowComplaintModal(true);
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-xs font-semibold shadow-xs transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Raise Maintenance Ticket</span>
                  </button>
                </div>

                {/* Complaint Tickets List with Integrated Timeline */}
                <div className="space-y-4">
                  {complaints.slice(0, 6).map((comp) => (
                    <div
                      key={comp.complaintId}
                      className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6"
                    >
                      <div className="lg:col-span-7">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-mono font-bold text-teal-600 dark:text-teal-400">
                            {comp.complaintId}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono">
                            Room {comp.roomNumber}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 font-mono">
                            {comp.priority} Priority
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {comp.category}: {comp.description}
                        </h4>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                          Logged on {comp.date} • Resident: {comp.studentName}
                        </div>
                      </div>

                      {/* 5-Stage Tracking Timeline (User Request) */}
                      <div className="lg:col-span-5 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                        <ComplaintTimeline
                          status={comp.status}
                          assignedTo={comp.assignedTo}
                          date={comp.date}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* VIEW: Fee Desk & Receipts */}
            {activeTab === 'fees' && (
              <div className="space-y-6">
                <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Hostel Accounts & Fee Ledger
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    View semester rent, mess subscription charges, and download official payment receipts
                  </p>
                </div>

                {/* Automated Room Fee Due & Overdue Alert Banner */}
                <AutomatedAlertBanner
                  notifications={notifications.filter((n) => n.type === 'FEE_DUE' || n.type === 'FEE_OVERDUE')}
                  onPayFee={(feeId) => {
                    const f = fees.find((item) => item.feeId === feeId);
                    if (f) {
                      setSelectedFee(f);
                      setShowPayModal(true);
                    }
                  }}
                  onNavigate={handleSelectTab}
                />

                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                        <tr>
                          <th className="p-3.5">Invoice ID</th>
                          <th className="p-3.5">Fee Category</th>
                          <th className="p-3.5">Amount</th>
                          <th className="p-3.5">Due Date</th>
                          <th className="p-3.5">Status</th>
                          <th className="p-3.5 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {fees.map((f) => (
                          <tr key={f.feeId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                            <td className="p-3.5 font-mono font-bold text-slate-900 dark:text-slate-100">
                              {f.feeId}
                            </td>
                            <td className="p-3.5 text-slate-700 dark:text-slate-300 font-medium">
                              {f.feeType}
                            </td>
                            <td className="p-3.5 font-mono font-bold text-slate-900 dark:text-slate-100">
                              ₹{f.amount.toLocaleString()}
                            </td>
                            <td className="p-3.5 text-slate-500 font-mono">
                              {f.dueDate}
                            </td>
                            <td className="p-3.5">
                              <span
                                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                                  f.status === 'PAID'
                                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                    : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                                }`}
                              >
                                {f.status}
                              </span>
                            </td>
                            <td className="p-3.5 text-right">
                              {f.status === 'PAID' ? (
                                <button
                                  onClick={() => showToast('Receipt PDF downloaded to device.', 'info')}
                                  className="text-teal-600 dark:text-teal-400 hover:underline font-semibold"
                                >
                                  Receipt #{f.transactionId?.slice(-6) || '849102'}
                                </button>
                              ) : (
                                <button
                                  onClick={() => {
                                    setSelectedFee(f);
                                    setShowPayModal(true);
                                  }}
                                  className="px-3 py-1 rounded-lg bg-teal-500 hover:bg-teal-600 text-white font-semibold shadow-xs"
                                >
                                  Pay via UPI
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* VIEW: Mess Menu & Ratings */}
            {activeTab === 'mess' && (
              <div className="space-y-6">
                <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Hostel Dining & Mess Schedule
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    FSSAI audited weekly menu, nutrition breakdown and resident feedback portal
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { meal: 'Breakfast', time: '7:30 - 9:00 AM', items: 'Aloo Paratha, Curd, Poha, Boiled Eggs / Banana, Tea / Coffee', tag: 'Morning Energy' },
                    { meal: 'Lunch', time: '12:30 - 2:00 PM', items: 'Shahi Paneer, Dal Tadka, Seasonal Veg, Jeera Rice, Phulka, Boondi Raita', tag: 'Standard Thali' },
                    { meal: 'Evening Snacks', time: '5:00 - 6:00 PM', items: 'Veg Cutlet / Samosa, Green Chutney, Adrak Chai / Milk', tag: 'Refreshment' },
                    { meal: 'Dinner', time: '7:30 - 9:30 PM', items: 'Mix Veg Korma, Yellow Dal Fry, Jeera Rice, Chapati, Gulab Jamun', tag: 'Special Feast' },
                  ].map((m, idx) => (
                    <div
                      key={idx}
                      className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold text-teal-600 dark:text-teal-400 font-mono">
                            {m.time}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                            {m.tag}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {m.meal}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                          {m.items}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Feedback Submission */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-2">
                    Submit Dining Quality Feedback
                  </h3>
                  <form onSubmit={handleSubmitMessFeedback} className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">Rate Meal Quality:</span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            type="button"
                            key={star}
                            onClick={() => setMessRating(star)}
                            className="p-1 text-amber-400 hover:scale-110 transition-transform"
                          >
                            <Star className={`w-4 h-4 ${star <= messRating ? 'fill-amber-400' : 'text-slate-300'}`} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      placeholder="Comment on taste, hygiene, or suggestion..."
                      value={messComment}
                      onChange={(e) => setMessComment(e.target.value)}
                      rows={2}
                      className="w-full text-xs p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-xs font-semibold shadow-xs"
                    >
                      Submit Feedback
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* VIEW: Notices & Campus Circulars */}
            {activeTab === 'notices' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      Official Campus Notices & Circulars
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Verified announcements published by Warden Office and Hostel Welfare Council
                    </p>
                  </div>
                  {portal === 'admin' && (
                    <button
                      onClick={() => setShowNewNoticeModal(true)}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-xs font-semibold shadow-xs transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Publish Circular</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {notices.map((n) => (
                    <div
                      key={n.noticeId}
                      className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400">
                            {n.category}
                          </span>
                          <span className="text-xs text-slate-400 font-mono">
                            {n.date}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {n.title}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                          {n.content}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                        <span>Issued by: {n.postedBy}</span>
                        {portal === 'admin' && (
                          <button
                            onClick={() => {
                              dataService.deleteNotice(n.noticeId);
                              loadData();
                              showToast('Notice removed.', 'info');
                            }}
                            className="text-rose-500 hover:underline"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* VIEW: Student Directory (Admin) */}
            {activeTab === 'students' && (
              <div className="space-y-6">
                <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Hostel Student Directory ({students.length} Enrolled)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Official database of residents, room assignments, branches and emergency contacts
                  </p>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                  <div className="overflow-x-auto max-h-[600px]">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 sticky top-0 border-b border-slate-200 dark:border-slate-800">
                        <tr>
                          <th className="p-3.5">Student</th>
                          <th className="p-3.5">Roll / ID</th>
                          <th className="p-3.5">Academic Course</th>
                          <th className="p-3.5">Room & Bed</th>
                          <th className="p-3.5">Status</th>
                          <th className="p-3.5">Contact</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {students.slice(0, 30).map((st) => (
                          <tr key={st.studentId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                            <td className="p-3.5">
                              <div className="flex items-center gap-2.5">
                                <img
                                  src={st.photo}
                                  alt={st.name}
                                  className="w-7 h-7 rounded-full object-cover"
                                />
                                <span className="font-semibold text-slate-900 dark:text-slate-100">
                                  {st.name}
                                </span>
                              </div>
                            </td>
                            <td className="p-3.5 font-mono font-bold text-slate-700 dark:text-slate-300">
                              {st.studentId}
                            </td>
                            <td className="p-3.5 text-slate-500">
                              {st.course} (Sem {st.semester})
                            </td>
                            <td className="p-3.5 font-mono">
                              {st.roomNumber ? (
                                <span className="text-teal-600 dark:text-teal-400 font-bold">
                                  Room {st.roomNumber} • Bed {st.bedNumber}
                                </span>
                              ) : (
                                <span className="text-amber-500">Unallocated</span>
                              )}
                            </td>
                            <td className="p-3.5">
                              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold">
                                {st.status}
                              </span>
                            </td>
                            <td className="p-3.5 font-mono text-slate-500">
                              {st.phone}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* VIEW: Rooms Directory (Warden/Admin Only) */}
            {session.role === 'ADMIN' && activeTab === 'rooms' && (
              <WardenRoomsDirectory
                rooms={rooms}
                hostels={hostels}
                students={students}
                onViewOnMap={(roomNumber) => {
                  setHighlightedRoomNumber(roomNumber);
                  handleSelectTab('map');
                }}
              />
            )}


            {/* VIEW: Admin Complaints Desk */}
            {activeTab === 'admin-complaints' && (
              <div className="space-y-6">
                <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Warden Complaints Management
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Dispatch campus technicians, track resolution SLAs and close verified maintenance work
                  </p>
                </div>

                <div className="space-y-3">
                  {complaints.map((c) => (
                    <div
                      key={c.complaintId}
                      className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono font-bold text-teal-600 dark:text-teal-400">
                            {c.complaintId}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-slate-700 dark:text-slate-300">
                            Room {c.roomNumber}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 font-mono">
                            {c.priority}
                          </span>
                        </div>
                        <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                          {c.category}: {c.description}
                        </h4>
                        <div className="text-slate-400 mt-1">
                          Logged by: {c.studentName} on {c.date}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {c.status !== 'IN PROGRESS' && c.status !== 'RESOLVED' && (
                          <button
                            onClick={() => handleUpdateComplaintStatus(c.complaintId, 'IN PROGRESS')}
                            className="px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 hover:bg-sky-100 text-sky-700 dark:text-sky-300 font-semibold"
                          >
                            Mark In Progress
                          </button>
                        )}
                        {c.status !== 'RESOLVED' && (
                          <button
                            onClick={() => handleUpdateComplaintStatus(c.complaintId, 'RESOLVED')}
                            className="px-3 py-1.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-white font-semibold"
                          >
                            Mark Resolved
                          </button>
                        )}
                        <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {c.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* VIEW: Admin Leaves Approval */}
            {activeTab === 'admin-leaves' && (
              <div className="space-y-6">
                <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Outpass Approval Desk
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Authorize or deny student leave applications and issue digital QR passes
                  </p>
                </div>

                <div className="space-y-3">
                  {leaveRequests.map((l) => (
                    <div
                      key={l.leaveId}
                      className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono font-bold text-teal-600 dark:text-teal-400">
                            {l.leaveId}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-slate-700 dark:text-slate-300">
                            Room {l.roomNumber}
                          </span>
                          <span className="font-bold text-slate-900 dark:text-slate-100">
                            {l.studentName}
                          </span>
                        </div>
                        <div className="text-slate-600 dark:text-slate-300">
                          Destination: <strong className="text-slate-900 dark:text-slate-100">{l.destination}</strong> • Reason: {l.reason}
                        </div>
                        <div className="text-slate-400 font-mono text-[11px] mt-1">
                          Dates: {l.startDate} to {l.endDate}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {l.status === 'PENDING' ? (
                          <>
                            <button
                              onClick={() => handleReviewLeave(l.leaveId, true)}
                              className="px-3 py-1.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-white font-semibold shadow-xs"
                            >
                              Approve & Issue QR
                            </button>
                            <button
                              onClick={() => handleReviewLeave(l.leaveId, false)}
                              className="px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 text-rose-700 dark:text-rose-300 font-semibold"
                            >
                              Reject
                            </button>
                          </>
                        ) : (
                          <span
                            className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded ${
                              l.status === 'APPROVED'
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                            }`}
                          >
                            {l.status}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* VIEW: Visitors Register */}
            {activeTab === 'visitors' && (
              <div className="space-y-6">
                <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Hostel Visitors & Guest Register
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Security gate log of parent visits and authorized campus guests
                  </p>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 border-b border-slate-200 dark:border-slate-800">
                        <tr>
                          <th className="p-3.5">Visitor Name</th>
                          <th className="p-3.5">Visiting Resident</th>
                          <th className="p-3.5">Relationship</th>
                          <th className="p-3.5">Date & Time</th>
                          <th className="p-3.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {visitors.map((v) => (
                          <tr key={v.visitorId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            <td className="p-3.5 font-bold text-slate-900 dark:text-slate-100">
                              {v.visitorName}
                            </td>
                            <td className="p-3.5 font-medium text-slate-700 dark:text-slate-300">
                              {v.studentName || 'Resident'} ({v.studentId})
                            </td>
                            <td className="p-3.5 text-slate-500">{v.relation || v.relationship || 'Parent'}</td>
                            <td className="p-3.5 font-mono text-slate-500">
                              {v.date} ({v.inTime || v.entryTime || '10:00 AM'})
                            </td>
                            <td className="p-3.5">
                              <span className="text-[10px] px-2 py-0.5 rounded font-mono bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold">
                                {v.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* VIEW: Security Gate Logs */}
            {activeTab === 'gate-log' && (
              <div className="space-y-6">
                <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Security Gatepost Live Biometric & QR Ledger
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Real-time timestamped ingress and egress records from North and Main campus gates
                  </p>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 border-b border-slate-200 dark:border-slate-800">
                        <tr>
                          <th className="p-3.5">Student ID</th>
                          <th className="p-3.5">Name</th>
                          <th className="p-3.5">Scan Direction</th>
                          <th className="p-3.5">Timestamp</th>
                          <th className="p-3.5">Gatepost</th>
                          <th className="p-3.5">Auth Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {[
                          { id: '23CS014', name: 'Harshita Sharma', dir: 'OUT', time: '2026-09-23 09:15', gate: 'North Gate 1', status: 'QR Verified' },
                          { id: '23CS029', name: 'Rohan Verma', dir: 'IN', time: '2026-09-23 08:45', gate: 'Main Gate 2', status: 'Biometric OK' },
                          { id: '23ME005', name: 'Amit Kumar', dir: 'OUT', time: '2026-09-23 08:30', gate: 'North Gate 1', status: 'QR Verified' },
                          { id: '23EC011', name: 'Pooja Nair', dir: 'IN', time: '2026-09-23 07:50', gate: 'Main Gate 1', status: 'Biometric OK' },
                        ].map((log, lIdx) => (
                          <tr key={lIdx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            <td className="p-3.5 font-mono font-bold text-slate-900 dark:text-slate-100">{log.id}</td>
                            <td className="p-3.5 font-medium">{log.name}</td>
                            <td className="p-3.5">
                              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${log.dir === 'OUT' ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300' : 'bg-teal-100 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300'}`}>
                                {log.dir}
                              </span>
                            </td>
                            <td className="p-3.5 font-mono text-slate-500">{log.time}</td>
                            <td className="p-3.5 text-slate-600 dark:text-slate-400">{log.gate}</td>
                            <td className="p-3.5">
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold">
                                {log.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* VIEW: Viva 3NF Relational Schema */}
            {activeTab === 'viva-schema' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="p-1 rounded-md bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400">
                        <Database className="w-4 h-4" />
                      </span>
                      <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                        Viva Defense: 3NF Relational Database Schema
                      </h2>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Structured in 3rd Normal Form for MySQL 8.0+. Ready to defend in B.Tech Semester 3 Web Technology Viva.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(sqlDdl);
                      setCopiedSql(true);
                      setTimeout(() => setCopiedSql(false), 2000);
                      showToast('SQL DDL copied to clipboard!', 'info');
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedSql ? 'Copied!' : 'Copy SQL DDL'}</span>
                  </button>
                </div>

                <div className="bg-[#0b1120] text-emerald-400 p-5 rounded-2xl font-mono text-xs overflow-x-auto border border-slate-800 shadow-lg">
                  <pre>{sqlDdl}</pre>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm text-xs">
                  <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm mb-2">
                    Key Viva Talking Points (200 Marks Defense)
                  </h4>
                  <ul className="space-y-1.5 text-slate-600 dark:text-slate-400 list-disc pl-4">
                    <li><strong>Normalization:</strong> Decomposed into separate relation tables (students, rooms, gate_passes, complaints, fee_payments) to eliminate insertion, update, and deletion anomalies.</li>
                    <li><strong>Referential Integrity:</strong> Enforces foreign keys with <code>ON DELETE CASCADE</code> for dependent tickets.</li>
                    <li><strong>Indexing Strategy:</strong> Clustered indices on primary keys; secondary composite indices on <code>(hostel_id, room_number)</code> for instant spatial map rendering.</li>
                  </ul>
                </div>
              </div>
            )}

            {/* VIEW: Roommate Matcher */}
            {activeTab === 'roommate' && (
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm max-w-2xl mx-auto space-y-4">
                <div className="text-center pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="p-3 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 w-fit mx-auto mb-2">
                    <HeartHandshake className="w-6 h-6" />
                  </div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Smart Roommate Compatibility Engine
                  </h2>
                  <p className="text-xs text-slate-500">
                    Answer lifestyle preferences to optimize mutual living harmony and academic quiet hours.
                  </p>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      1. Sleep Routine & Lights Out
                    </label>
                    <select className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                      <option>Early Bird (Lights out by 10:30 PM)</option>
                      <option>Night Owl (Study till 2:00 AM)</option>
                      <option>Flexible / Coding Sprint dependent</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      2. Room Study Atmosphere
                    </label>
                    <select className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                      <option>Pin-drop Silence (Headphones required)</option>
                      <option>Moderate Discussion / Collaborative Study</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      3. AC Temperature Preference
                    </label>
                    <select className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                      <option>Cool (21°C - 23°C)</option>
                      <option>Comfortable (24°C - 26°C)</option>
                      <option>Fan Preferred / AC Off</option>
                    </select>
                  </div>

                  <button
                    onClick={() => showToast('Preferences updated! Roommate match score: 94%', 'success')}
                    className="w-full py-2.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-white font-semibold transition-colors mt-2"
                  >
                    Save Preferences & Refresh Match Score
                  </button>
                </div>
              </div>
            )}

            {/* VIEW: 24x7 Emergency SOS */}
            {activeTab === 'emergency' && (
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm max-w-2xl mx-auto space-y-4">
                <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-rose-500 text-white">
                    <PhoneCall className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-rose-900 dark:text-rose-200">
                      24x7 Campus Emergency & Medical Dispatch
                    </h2>
                    <p className="text-xs text-rose-700 dark:text-rose-400">
                      Instant direct lines to hostel warden, ambulance, and security control room.
                    </p>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-slate-100">Chief Hostel Warden SOS</div>
                      <div className="text-slate-400">Dr. Suresh Verma</div>
                    </div>
                    <a href="tel:9411200021" className="px-3 py-1.5 rounded-xl bg-teal-500 text-white font-semibold">
                      +91 94112 00021
                    </a>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-slate-100">Campus Health Center & Ambulance</div>
                      <div className="text-slate-400">24/7 Medical Room (Gate 1)</div>
                    </div>
                    <a href="tel:102" className="px-3 py-1.5 rounded-xl bg-rose-500 text-white font-semibold">
                      Call 102
                    </a>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-slate-100">Campus Security Control Room</div>
                      <div className="text-slate-400">Main Gate Post</div>
                    </div>
                    <a href="tel:9411200099" className="px-3 py-1.5 rounded-xl bg-slate-800 text-white font-semibold">
                      +91 94112 00099
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* MODAL: Digital Gate Pass with SVG QR */}
      {activeGatePassForModal && (
        <DigitalGatePassModal
          pass={activeGatePassForModal}
          onClose={() => setActiveGatePassForModal(null)}
        />
      )}

      {/* MODAL: Modern Maintenance Grievance with Visual Categories */}
      <ComplaintModal
        isOpen={showComplaintModal}
        onClose={() => setShowComplaintModal(false)}
        onSubmit={handleCreateComplaintFromModal}
        defaultRoomNumber={compRoomNumber || '203'}
      />

      {/* MODAL: Find My Room Wayfinder */}
      <FindMyRoomModal
        isOpen={showFindMyRoomModal}
        onClose={() => setShowFindMyRoomModal(false)}
        session={session}
        onHighlightOnMap={handleHighlightOnMap}
      />

      {/* MODAL: Apply for Leave / Gate Pass */}
      {showGatePassModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Apply for Digital Gate Pass
              </h4>
              <button
                onClick={() => setShowGatePassModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateLeaveRequest} className="p-5 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Destination City / Address
                </label>
                <input
                  type="text"
                  placeholder="e.g. Home Residence, Jaipur"
                  value={gpDestination}
                  onChange={(e) => setGpDestination(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    From Date
                  </label>
                  <input
                    type="date"
                    value={gpStartDate}
                    onChange={(e) => setGpStartDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Return Date
                  </label>
                  <input
                    type="date"
                    value={gpEndDate}
                    onChange={(e) => setGpEndDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Purpose / Reason
                </label>
                <textarea
                  rows={2}
                  placeholder="Reason for leaving campus..."
                  value={gpReason}
                  onChange={(e) => setGpReason(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none"
                  required
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowGatePassModal(false)}
                  className="px-3 py-1.5 rounded-xl text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white font-semibold shadow-xs"
                >
                  Submit for Approval
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Online Fee Payment */}
      {showPayModal && selectedFee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Online UPI Payment
              </h4>
              <button
                onClick={() => setShowPayModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 text-center text-xs space-y-3">
              <span className="text-slate-400 block">{selectedFee.feeType}</span>
              <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100">
                ₹{selectedFee.amount.toLocaleString()}
              </div>

              <div className="p-3 bg-white border border-slate-200 rounded-2xl inline-block shadow-sm">
                <QrCode className="w-32 h-32 text-slate-900 mx-auto" />
              </div>
              <div className="font-mono text-slate-500">UPI: campus.hostel@sbi</div>

              <button
                onClick={() => handlePayFee(selectedFee.feeId)}
                className="w-full py-2.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-white font-semibold shadow-xs mt-2"
              >
                Authorize & Confirm ₹{selectedFee.amount.toLocaleString()}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Publish Notice (Admin) */}
      {showNewNoticeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Publish Campus Notice
              </h4>
              <button
                onClick={() => setShowNewNoticeModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddNotice} className="p-5 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Circular Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Water Tank Sanitization Schedule"
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none"
                  required
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Category
                </label>
                <select
                  value={noticeCategory}
                  onChange={(e) => setNoticeCategory(e.target.value as any)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none"
                >
                  <option value="Hostel">Hostel Welfare</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Mess">Mess Committee</option>
                  <option value="Emergency">Emergency</option>
                  <option value="Events">Campus Events</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Announcement Details
                </label>
                <textarea
                  rows={4}
                  placeholder="Write notice body..."
                  value={noticeContent}
                  onChange={(e) => setNoticeContent(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none"
                  required
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewNoticeModal(false)}
                  className="px-3 py-1.5 rounded-xl text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white font-semibold shadow-xs"
                >
                  Publish Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mobile-First Floating Bottom Navigation */}
      <BottomNav
        portal={portal}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        pendingCount={complaints.filter((c) => c.status !== 'RESOLVED').length}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
