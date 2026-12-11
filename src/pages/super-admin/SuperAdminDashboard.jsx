import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import { getUsers } from '../../utils/storage';
import {
  Calendar,
  Layers,
  Building,
  Users,
  Ticket,
  Clock,
  CheckCircle2,
  Sparkles,
  TrendingUp,
  UserCheck,
  ShieldCheck,
  Plus,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from 'recharts';

export const SuperAdminDashboard = () => {
  const { mainEvents, subEvents } = useSelector((state) => state.events);
  const { venues, venueRequests } = useSelector((state) => state.venues);
  const { mainRegistrations, subRegistrations } = useSelector((state) => state.registrations);
  const allUsers = getUsers();

  const eventManagers = allUsers.filter((u) => u.role === 'event_manager');
  const pendingManagers = eventManagers.filter((m) => m.status === 'pending_approval');
  const pendingVenues = venueRequests.filter((v) => v.status === 'pending');
  const totalVerifiedEntries = mainRegistrations.filter((r) => r.entryStatus === 'entered').length;

  // Department-wise student participation
  const deptMap = {};
  mainRegistrations.forEach((r) => {
    const dept = r.department.split(' ')[0];
    deptMap[dept] = (deptMap[dept] || 0) + 1;
  });
  const deptData = Object.keys(deptMap).map((d) => ({ name: d, count: deptMap[d] }));

  // Venue utilization
  const venueUsageData = venues.slice(0, 5).map((v) => ({
    name: v.name.split(' ')[0] + ' ' + (v.name.split(' ')[1] || ''),
    bookings: venueRequests.filter((r) => r.venueId === v.id && r.status === 'approved').length,
    capacity: v.capacity,
  }));

  const COLORS = ['#116466', '#D9B08C', '#2C3531', '#FFCB9A', '#187e81', '#0b4748'];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-brand-teal to-brand-tealDark rounded-3xl p-6 sm:p-8 text-white shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-bold uppercase tracking-widest bg-white/20 px-2.5 py-0.5 rounded-full text-brand-peach">
              Super Admin / Chief Organiser
            </span>
            <span className="text-xs text-brand-mint">Sri Eshwar College of Engineering</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            EventEase 2.0 Command Center
          </h1>
          <p className="text-xs sm:text-sm text-brand-mint mt-1 max-w-xl">
            Complete institutional control over Main Events, Sub-event approvals, Venue allocation matrices, Staff accounts, and QR Gate Admissions.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Link to="/super-admin/main-events">
            <Button variant="secondary" size="md" icon={Plus}>
              Create Main Event
            </Button>
          </Link>
          <Link to="/super-admin/managers">
            <Button variant="outline" size="md" className="bg-white/10 text-white border-white/20 hover:bg-white/20">
              Approve Managers ({pendingManagers.length})
            </Button>
          </Link>
        </div>
      </div>

      {/* 8 Core Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Main Events"
          value={mainEvents.length}
          subtitle="Annual fests & symposiums"
          icon={Calendar}
          color="teal"
        />
        <StatCard
          title="Total Sub-Events"
          value={subEvents.length}
          subtitle="Competitions & sessions"
          icon={Layers}
          color="sand"
        />
        <StatCard
          title="Approved Event Managers"
          value={eventManagers.filter((m) => m.status === 'approved').length}
          subtitle="Faculty coordinators"
          icon={UserCheck}
          color="emerald"
        />
        <StatCard
          title="Pending Manager Approvals"
          value={pendingManagers.length}
          subtitle="Awaiting authorization"
          icon={Clock}
          color="peach"
        />
        <StatCard
          title="Students Registered"
          value={mainRegistrations.length}
          subtitle="Main event passes"
          icon={Users}
          color="teal"
        />
        <StatCard
          title="Total Venue Requests"
          value={venueRequests.length}
          subtitle="Sub-event applications"
          icon={Building}
          color="sand"
        />
        <StatCard
          title="Pending Venue Approvals"
          value={pendingVenues.length}
          subtitle="Clearance queue"
          icon={Clock}
          color="rose"
        />
        <StatCard
          title="Gate Verified Entries"
          value={totalVerifiedEntries}
          subtitle="Scanned through main gate"
          icon={CheckCircle2}
          color="emerald"
        />
      </div>

      {/* Action Banners & Quick Review Queues */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pending Event Manager Applications */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-subtle space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-brand-dark flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-purple-700" />
              <span>Pending Event Manager Applications ({pendingManagers.length})</span>
            </h3>
            <Link to="/super-admin/managers" className="text-xs text-brand-teal font-semibold hover:underline">
              Review all
            </Link>
          </div>

          {pendingManagers.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              All faculty manager applications have been reviewed!
            </div>
          ) : (
            <div className="space-y-3">
              {pendingManagers.map((m) => (
                <div
                  key={m.id}
                  className="p-3.5 rounded-xl border border-amber-200 bg-amber-50/20 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-bold text-brand-dark block">{m.name}</span>
                    <span className="text-slate-500">{m.department} • {m.designation}</span>
                  </div>
                  <Link to="/super-admin/managers">
                    <Button variant="outline" size="sm">
                      Review & Assign
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending Venue Requests */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-subtle space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-brand-dark flex items-center gap-2">
              <Building className="w-5 h-5 text-brand-teal" />
              <span>Sub-Event Venue Clearances ({pendingVenues.length})</span>
            </h3>
            <Link to="/approvals" className="text-xs text-brand-teal font-semibold hover:underline">
              Approvals Queue
            </Link>
          </div>

          {pendingVenues.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No pending venue requests awaiting clearance.
            </div>
          ) : (
            <div className="space-y-3">
              {pendingVenues.map((v) => (
                <div
                  key={v.id}
                  className="p-3.5 rounded-xl border border-amber-200 bg-amber-50/20 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-bold text-brand-dark block">{v.subEventName}</span>
                    <span className="text-slate-500">Requested: {v.venueName} • {v.date} ({v.startTime} - {v.endTime})</span>
                  </div>
                  <Link to="/approvals">
                    <Button variant="outline" size="sm">
                      Clear Slot
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Department-wise Participation */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-subtle space-y-4">
          <h3 className="text-base font-bold text-brand-dark">
            Department-wise Student Registrations
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptData}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip />
                <Bar dataKey="count" fill="#116466" name="Students" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Venue Allocation Comparison */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-subtle space-y-4">
          <h3 className="text-base font-bold text-brand-dark">
            Venue Allocations (Approved Sub-Events)
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={venueUsageData}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip />
                <Bar dataKey="bookings" fill="#D9B08C" name="Sessions" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
