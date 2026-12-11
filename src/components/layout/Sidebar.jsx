import React from 'react';
import {
  LayoutDashboard,
  Calendar,
  Building2,
  BookmarkCheck,
  CheckSquare,
  Users,
  QrCode,
  BarChart3,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ShieldCheck,
  Layers,
  Utensils,
  ScanLine,
  UserCheck,
  Ticket,
} from 'lucide-react';
import { NavLink as RouterNavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export const Sidebar = ({ isCollapsed, setIsCollapsed, isMobileOpen, setIsMobileOpen }) => {
  const {
    role,
    user,
    logout,
    isSuperAdmin,
    isEventManager,
    isStudent,
    isRegistrationStaff,
    isFoodStaff,
  } = useAuth();

  // Role-specific navigation menus
  let navItems = [];

  if (isSuperAdmin) {
    navItems = [
      { label: 'Admin Dashboard', to: '/dashboard', icon: LayoutDashboard },
      { label: 'Main Events', to: '/super-admin/main-events', icon: Calendar },
      { label: 'Manager Approvals', to: '/super-admin/managers', icon: UserCheck, badge: 'Req' },
      { label: 'Campus Venues', to: '/venues', icon: Building2 },
      { label: 'Venue Requests', to: '/approvals', icon: CheckSquare },
      { label: 'Staff Management', to: '/super-admin/staff', icon: ShieldCheck },
      { label: 'All Registrations', to: '/registrations', icon: Users },
      { label: 'Gate & Food Logs', to: '/staff/entry-history', icon: ScanLine },
      { label: 'Analytics & Reports', to: '/reports', icon: BarChart3 },
      { label: 'Settings', to: '/settings', icon: Settings },
    ];
  } else if (isEventManager) {
    navItems = [
      { label: 'Manager Dashboard', to: '/dashboard', icon: LayoutDashboard },
      { label: 'My Sub-events', to: '/manager/sub-events', icon: Layers },
      { label: 'Request Venue', to: '/venues/calendar', icon: Building2 },
      { label: 'Venue Request Log', to: '/my-bookings', icon: BookmarkCheck },
      { label: 'Participant Roster', to: '/registrations', icon: Users },
      { label: 'Sub-event Attendance', to: '/manager/attendance', icon: QrCode },
      { label: 'Reports', to: '/reports', icon: BarChart3 },
      { label: 'Settings', to: '/settings', icon: Settings },
    ];
  } else if (isStudent) {
    navItems = [
      { label: 'Student Dashboard', to: '/dashboard', icon: LayoutDashboard },
      { label: 'Explore College Fests', to: '/events', icon: Calendar },
      { label: 'My Registrations', to: '/my-bookings', icon: BookmarkCheck },
      { label: 'My Digital QR Tickets', to: '/student/qr-tickets', icon: Ticket, badge: 'QR' },
      { label: 'Attendance History', to: '/student/attendance-history', icon: QrCode },
      { label: 'Campus Venues', to: '/venues', icon: Building2 },
      { label: 'Settings', to: '/settings', icon: Settings },
    ];
  } else if (isRegistrationStaff) {
    navItems = [
      { label: 'Entry Scanner', to: '/attendance', icon: ScanLine, badge: 'Gate' },
      { label: 'Verification Logs', to: '/staff/entry-history', icon: CheckSquare },
      { label: 'Settings', to: '/settings', icon: Settings },
    ];
  } else if (isFoodStaff) {
    navItems = [
      { label: 'Food QR Scanner', to: '/staff/food-scanner', icon: Utensils, badge: 'Lunch' },
      { label: 'Distribution Logs', to: '/staff/food-history', icon: CheckSquare },
      { label: 'Settings', to: '/settings', icon: Settings },
    ];
  } else {
    navItems = [
      { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
      { label: 'Events', to: '/events', icon: Calendar },
      { label: 'Settings', to: '/settings', icon: Settings },
    ];
  }

  const roleLabels = {
    super_admin: 'Super Admin',
    event_manager: 'Event Manager',
    student: 'Student',
    registration_staff: 'Registration Staff',
    food_staff: 'Food Staff',
  };

  const roleColors = {
    super_admin: 'bg-purple-100 text-purple-800 border-purple-200',
    event_manager: 'bg-teal-100 text-brand-teal border-brand-teal/30',
    student: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    registration_staff: 'bg-blue-100 text-blue-800 border-blue-200',
    food_staff: 'bg-amber-100 text-amber-800 border-amber-200',
  };

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-brand-dark/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 flex flex-col bg-white border-r border-slate-200/80 transition-all duration-300 ease-in-out ${
          isCollapsed ? 'w-20' : 'w-64'
        } ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100">
          <RouterNavLink to="/dashboard" className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-brand-teal flex items-center justify-center text-white shadow-sm flex-shrink-0">
              <Sparkles className="w-5 h-5 text-brand-peach" />
            </div>
            {!isCollapsed && (
              <div className="flex flex-col">
                <span className="text-base font-extrabold tracking-tight text-brand-dark leading-tight">
                  Event<span className="text-brand-teal">Ease</span> 2.0
                </span>
                <span className="text-[9px] text-brand-teal font-bold tracking-wider uppercase truncate">
                  Sri Eshwar College
                </span>
              </div>
            )}
          </RouterNavLink>

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Current Active Role Indicator */}
        {!isCollapsed && user && (
          <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-100">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">Logged Role:</span>
              <span
                className={`px-2 py-0.5 rounded-md font-semibold text-[11px] border ${
                  roleColors[role] || 'bg-slate-100 text-slate-700'
                }`}
              >
                {roleLabels[role] || role}
              </span>
            </div>
          </div>
        )}

        {/* Role-Specific Nav List */}
        <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <RouterNavLink
                key={item.to}
                to={item.to}
                onClick={() => setIsMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 group ${
                    isActive
                      ? 'bg-brand-mint/50 text-brand-teal shadow-sm'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-brand-dark'
                  } ${isCollapsed ? 'justify-center px-2' : ''}`
                }
                title={isCollapsed ? item.label : undefined}
              >
                <Icon className="w-4 h-4 flex-shrink-0 transition-colors group-hover:text-brand-teal" />
                {!isCollapsed && <span className="flex-1 truncate">{item.label}</span>}
                {!isCollapsed && item.badge && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 bg-brand-sand/30 text-amber-900 rounded">
                    {item.badge}
                  </span>
                )}
              </RouterNavLink>
            );
          })}
        </nav>

        {/* Bottom Profile / Logout */}
        <div className="p-3 border-t border-slate-100 space-y-2">
          {!isCollapsed && user && (
            <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg bg-slate-50 border border-slate-100">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-8 h-8 rounded-full object-cover border border-brand-teal/20"
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-brand-dark truncate">{user.name}</p>
                <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
              </div>
            </div>
          )}

          <button
            onClick={logout}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors ${
              isCollapsed ? 'justify-center' : ''
            }`}
            title="Log out"
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            {!isCollapsed && <span>Log out</span>}
          </button>
        </div>
      </aside>
    </>
  );
};
