import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import {
  Calendar,
  Users,
  Building,
  QrCode,
  Plus,
  ArrowRight,
  Clock,
  Layers,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

export const CoordinatorDashboard = () => {
  const { user, isSuperAdmin } = useAuth();
  const eventsState = useSelector((state) => state.events);
  const regState = useSelector((state) => state.registrations);
  const venuesState = useSelector((state) => state.venues);

  const mainEvents = eventsState?.mainEvents || [];
  const subEvents = eventsState?.subEvents || [];
  const subRegistrations = regState?.subRegistrations || [];
  const venueRequests = venuesState?.venueRequests || [];

  // Sub-events managed by this Event Manager
  const mySubEvents = subEvents.filter(
    (s) => isSuperAdmin || s.assignedManagerId === user?.id || s.assignedManagerName === user?.name
  );

  // My venue requests
  const myVenueRequests = venueRequests.filter(
    (b) => isSuperAdmin || b.managerId === user?.id || b.managerName === user?.name
  );

  // Sub-event participant registrations for this manager's events
  const mySubEventIds = new Set(mySubEvents.map((s) => s.id));
  const myParticipants = subRegistrations.filter((r) => mySubEventIds.has(r.subEventId));
  const presentCount = myParticipants.filter((r) => r.attendanceStatus === 'present').length;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-brand-teal to-brand-tealDark rounded-3xl p-6 sm:p-8 text-white shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-bold uppercase tracking-widest bg-white/20 px-2.5 py-0.5 rounded-full text-brand-peach">
              Event Manager Hub
            </span>
            <span className="text-xs text-brand-mint">{user?.department || 'Department Coordinator'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {user?.name}
          </h1>
          <p className="text-xs sm:text-sm text-brand-mint mt-1 max-w-xl">
            Manage your assigned sub-events, track Super Admin venue clearances, verify participant rosters, and project QR Type 3 check-in codes.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <Link to="/manager/sub-events">
            <Button variant="secondary" size="md" icon={Plus}>
              Manage Sub-events
            </Button>
          </Link>
          <Link to="/venues/calendar">
            <Button
              variant="outline"
              size="md"
              icon={Building}
              className="bg-white/10 text-white border-white/20 hover:bg-white/20"
            >
              Request Venue
            </Button>
          </Link>
          <Link to="/manager/attendance">
            <Button
              variant="outline"
              size="md"
              icon={QrCode}
              className="bg-white/10 text-white border-white/20 hover:bg-white/20"
            >
              Live QR Attendance
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Assigned Sub-events"
          value={mySubEvents.length}
          subtitle="Competitions & sessions"
          icon={Layers}
          color="teal"
        />
        <StatCard
          title="Registered Contestants"
          value={myParticipants.length}
          subtitle="Signed-up students"
          icon={Users}
          color="sand"
        />
        <StatCard
          title="Venue Clearances"
          value={`${myVenueRequests.filter((b) => b.status === 'approved').length}/${myVenueRequests.length}`}
          subtitle="Approved by Super Admin"
          icon={Building}
          color="peach"
        />
        <StatCard
          title="Verified Attendance"
          value={presentCount}
          subtitle="Checked-in contestants"
          icon={QrCode}
          color="emerald"
        />
      </div>

      {/* Two Column Layout: Managed Sub-events & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Managed Sub-events List */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-subtle space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-brand-dark">
                My Managed Sub-events
              </h3>
              <p className="text-xs text-slate-500">Live operational status and venue allocations</p>
            </div>
            <Link
              to="/manager/sub-events"
              className="text-xs text-brand-teal font-semibold hover:underline"
            >
              View all ({mySubEvents.length})
            </Link>
          </div>

          {mySubEvents.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No sub-events assigned yet. Click "Manage Sub-events" to create a new sub-event under INFERNO 2027.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden text-xs">
              {mySubEvents.map((sub) => (
                <div
                  key={sub.id}
                  className="p-4 bg-white flex items-center justify-between hover:bg-slate-50 transition-colors gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-brand-dark text-sm truncate">
                        {sub.name}
                      </span>
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                          sub.venueStatus === 'venue_approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {sub.venueStatus === 'venue_approved' ? 'Venue Cleared' : 'Venue Pending'}
                      </span>
                    </div>
                    <p className="text-slate-500 text-xs">
                      {sub.venueName} • {sub.eventDate} ({sub.startTime} - {sub.endTime})
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="text-xs font-bold text-brand-teal block">
                      {sub.registeredCount || 0} / {sub.maxParticipants} Registered
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                      {sub.attendanceSessionCode}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Manager Actions */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-subtle space-y-4">
          <h3 className="text-base font-bold text-brand-dark">
            Event Manager Actions
          </h3>

          <div className="space-y-3">
            <Link
              to="/manager/sub-events"
              className="w-full text-left p-3.5 rounded-xl border border-slate-200 hover:border-brand-teal/40 hover:bg-brand-mint/20 transition-all flex items-center justify-between group block"
            >
              <div>
                <span className="font-bold text-xs text-brand-dark block group-hover:text-brand-teal">
                  Create / Edit Sub-events
                </span>
                <span className="text-[11px] text-slate-500">
                  Launch competitions under INFERNO 2027
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-brand-teal" />
            </Link>

            <Link
              to="/venues/calendar"
              className="w-full text-left p-3.5 rounded-xl border border-slate-200 hover:border-brand-teal/40 hover:bg-brand-mint/20 transition-all flex items-center justify-between group block"
            >
              <div>
                <span className="font-bold text-xs text-brand-dark block group-hover:text-brand-teal">
                  Check Venue & Request Slot
                </span>
                <span className="text-[11px] text-slate-500">
                  Check availability matrix & reserve hall
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-brand-teal" />
            </Link>

            <Link
              to="/manager/attendance"
              className="w-full text-left p-3.5 rounded-xl border border-slate-200 hover:border-brand-teal/40 hover:bg-brand-mint/20 transition-all flex items-center justify-between group block"
            >
              <div>
                <span className="font-bold text-xs text-brand-dark block group-hover:text-brand-teal">
                  Generate Session QR (Type 3)
                </span>
                <span className="text-[11px] text-slate-500">
                  Project dynamic code for student check-in
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-brand-teal" />
            </Link>

            <Link
              to="/registrations"
              className="w-full text-left p-3.5 rounded-xl border border-slate-200 hover:border-brand-teal/40 hover:bg-brand-mint/20 transition-all flex items-center justify-between group block"
            >
              <div>
                <span className="font-bold text-xs text-brand-dark block group-hover:text-brand-teal">
                  Participant Roster & Export
                </span>
                <span className="text-[11px] text-slate-500">
                  View contestant lists & export CSV
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-brand-teal" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
