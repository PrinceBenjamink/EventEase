import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useBookings } from '../../hooks/useBookings';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import {
  Inbox,
  Clock,
  CheckCircle2,
  Calendar,
  Building,
  Check,
  X,
  ArrowRight,
} from 'lucide-react';

export const FacultyDashboard = () => {
  const { user } = useAuth();
  const { allBookings, stats, handleApprove, handleReject } = useBookings();
  const venuesState = useSelector((state) => state.venues);
  const venues = venuesState?.venues || venuesState?.items || [];

  const pendingBookings = allBookings.filter((b) => b.status === 'pending');
  const approvedBookings = allBookings.filter((b) => b.status === 'approved').slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-brand-teal to-brand-tealDark rounded-3xl p-6 sm:p-8 text-white shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-bold uppercase tracking-widest bg-white/20 px-2.5 py-0.5 rounded-full text-brand-peach">
              Faculty Approvals Portal
            </span>
            <span className="text-xs text-brand-mint">Campus Operations</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {user?.name}
          </h1>
          <p className="text-xs sm:text-sm text-brand-mint mt-1 max-w-xl">
            You have <strong className="text-brand-peach font-bold">{pendingBookings.length} venue booking requests</strong> awaiting your authorization. Review conflict-free time slots and clear schedules.
          </p>
        </div>

        <Link to="/approvals">
          <Button variant="secondary" size="md">
            Review Approvals
          </Button>
        </Link>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Pending Requests"
          value={stats.pending}
          subtitle="Action required"
          icon={Clock}
          color="peach"
        />
        <StatCard
          title="Approved Bookings"
          value={stats.approved}
          subtitle="Confirmed venues"
          icon={CheckCircle2}
          color="emerald"
        />
        <StatCard
          title="Total Venues"
          value={venues.length}
          subtitle="Campus facilities"
          icon={Building}
          color="teal"
        />
        <StatCard
          title="Total Submissions"
          value={stats.total}
          subtitle="All semesters"
          icon={Inbox}
          color="sand"
        />
      </div>

      {/* Grid: Pending Approvals & Upcoming Confirmed Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Pending Requests with Quick Approve */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-subtle space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-brand-dark flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-500" />
              <span>Pending Clearance ({pendingBookings.length})</span>
            </h3>
            <Link to="/approvals" className="text-xs text-brand-teal font-semibold hover:underline">
              Full Queue
            </Link>
          </div>

          {pendingBookings.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              All booking requests have been reviewed and processed!
            </div>
          ) : (
            <div className="space-y-3">
              {pendingBookings.map((b) => (
                <div
                  key={b.id}
                  className="p-4 rounded-xl border border-amber-200/80 bg-amber-50/20 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-sm text-brand-dark truncate block">
                      {b.eventName}
                    </span>
                    <span className="text-xs text-brand-teal font-medium block">
                      {b.venueName}
                    </span>
                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                      <span>{b.date}</span>
                      <span>•</span>
                      <span>
                        {b.startTime} - {b.endTime}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleApprove(b.id, user?.name)}
                      className="p-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-sm"
                      title="Quick Approve"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <Link to="/approvals">
                      <Button variant="outline" size="sm">
                        Review
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Confirmed Upcoming Venue Schedule */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-subtle space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-brand-dark flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-brand-teal" />
              <span>Upcoming Approved Events</span>
            </h3>
            <Link to="/venues/calendar" className="text-xs text-brand-teal font-semibold hover:underline">
              Live Calendar
            </Link>
          </div>

          <div className="space-y-3">
            {approvedBookings.map((b) => (
              <div
                key={b.id}
                className="p-3.5 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-4 hover:border-brand-teal/40 transition-colors"
              >
                <div>
                  <span className="font-bold text-sm text-brand-dark block">
                    {b.eventName}
                  </span>
                  <span className="text-xs text-slate-500">
                    {b.venueName} • {b.date} ({b.startTime} - {b.endTime})
                  </span>
                  <span className="block text-[11px] text-slate-400 mt-0.5">
                    Authorized by: {b.approvedBy}
                  </span>
                </div>
                <StatusBadge status="approved" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
