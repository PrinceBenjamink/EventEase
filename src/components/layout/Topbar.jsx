import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Bell,
  Search,
  ChevronDown,
  User,
  Shield,
  Layers,
  GraduationCap,
  ScanLine,
  Utensils,
  Building,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useNotifications } from '../../hooks/useNotifications';
import { useLocation, useNavigate } from 'react-router-dom';

export const Topbar = ({ setIsMobileOpen }) => {
  const { user, role, loginAsDemo } = useAuth();
  const { notifications, unreadCount, markNotificationAsRead, markAllNotificationsAsRead } =
    useNotifications();
  const location = useLocation();
  const navigate = useNavigate();

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  const notifRef = useRef(null);
  const roleRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setIsNotifOpen(false);
      }
      if (roleRef.current && !roleRef.current.contains(e.target)) {
        setIsRoleDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const pathSegments = location.pathname
    .split('/')
    .filter(Boolean)
    .map((seg) => seg.charAt(0).toUpperCase() + seg.slice(1).replace('-', ' '));

  const handleGlobalSearch = (e) => {
    e.preventDefault();
    if (globalSearch.trim()) {
      navigate(`/events?search=${encodeURIComponent(globalSearch.trim())}`);
      setGlobalSearch('');
    }
  };

  const roleIcons = {
    super_admin: Shield,
    event_manager: Layers,
    student: GraduationCap,
    registration_staff: ScanLine,
    food_staff: Utensils,
  };

  const RoleIcon = roleIcons[role] || User;

  return (
    <header className="h-16 bg-white border-b border-slate-200/80 sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6">
      {/* Left: Mobile Menu & Breadcrumbs */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setIsMobileOpen(true)}
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-400">
          <span className="text-brand-teal font-bold">SECE EventEase</span>
          {pathSegments.length > 0 && <span>/</span>}
          {pathSegments.map((seg, idx) => (
            <React.Fragment key={idx}>
              <span className="font-semibold text-brand-dark">{seg}</span>
              {idx < pathSegments.length - 1 && <span>/</span>}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Center Search */}
      <form
        onSubmit={handleGlobalSearch}
        className="hidden md:flex items-center relative max-w-xs w-full mx-4"
      >
        <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
        <input
          type="text"
          value={globalSearch}
          onChange={(e) => setGlobalSearch(e.target.value)}
          placeholder="Search events, venues, fests..."
          className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-brand-dark placeholder-slate-400 focus:outline-none focus:bg-white focus:border-brand-teal transition-all"
        />
      </form>

      {/* Right Controls */}
      <div className="flex items-center gap-2.5">
        {/* 5-Role Demo Switcher */}
        <div className="relative" ref={roleRef}>
          <button
            onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-brand-mintSoft bg-brand-mintLight hover:bg-brand-mint text-brand-teal text-xs font-semibold transition-all shadow-sm"
          >
            <RoleIcon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline capitalize">
              Role: {role.replace('_', ' ')}
            </span>
            <ChevronDown className="w-3.5 h-3.5 opacity-70" />
          </button>

          {isRoleDropdownOpen && (
            <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-elevated border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95">
              <div className="px-3 py-1.5 border-b border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Switch Role Persona (5 Roles)
                </span>
                <span className="text-[11px] text-slate-500">
                  Select persona to test permissions
                </span>
              </div>
              <div className="p-1 space-y-0.5">
                {[
                  { r: 'super_admin', label: 'Super Admin', desc: 'Dr. K. Sudhakar (Chief Organiser)' },
                  { r: 'event_manager', label: 'Event Manager', desc: 'Prof. Ramesh (Sub-events & Venues)' },
                  { r: 'student', label: 'Student', desc: 'Rahul Sharma (Main & Sub Passes)' },
                  { r: 'registration_staff', label: 'Registration Staff', desc: 'Karthik N. (Gate Entry Scanner)' },
                  { r: 'food_staff', label: 'Food Staff', desc: 'Murugan S. (Lunch Distribution)' },
                ].map((item) => (
                  <button
                    key={item.r}
                    onClick={() => {
                      loginAsDemo(item.r);
                      setIsRoleDropdownOpen(false);
                      navigate('/dashboard');
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors flex items-start justify-between ${
                      role === item.r
                        ? 'bg-brand-mint/50 text-brand-teal font-semibold'
                        : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-bold flex items-center gap-1.5">
                        <span>{item.label}</span>
                        {role === item.r && <span className="w-1.5 h-1.5 rounded-full bg-brand-teal" />}
                      </div>
                      <div className="text-[10px] text-slate-400">{item.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Notifications Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 relative transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-elevated border border-slate-200 overflow-hidden z-50">
              <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-b border-slate-100">
                <span className="text-xs font-bold text-brand-dark">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllNotificationsAsRead}
                    className="text-[10px] text-brand-teal hover:underline font-semibold"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400">No notifications</div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => markNotificationAsRead(notif.id)}
                      className={`p-3 text-xs transition-colors cursor-pointer hover:bg-slate-50 ${
                        !notif.read ? 'bg-brand-mint/15 font-medium' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-bold text-brand-dark">{notif.title}</span>
                        <span className="text-[10px] text-slate-400">{notif.time}</span>
                      </div>
                      <p className="text-slate-600 mt-1 text-[11px] leading-relaxed">
                        {notif.message}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Badge */}
        {user && (
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-7 h-7 rounded-full object-cover border border-slate-200"
            />
            <div className="hidden lg:block text-left">
              <p className="text-xs font-bold text-brand-dark leading-tight">{user.name}</p>
              <p className="text-[10px] text-brand-teal font-semibold capitalize">{role.replace('_', ' ')}</p>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
