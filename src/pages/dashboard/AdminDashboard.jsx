import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import {
  Calendar,
  Building,
  Users,
  Ticket,
  Clock,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  TrendingUp,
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

export const AdminDashboard = () => {
  const eventsState = useSelector((state) => state.events);
  const venuesState = useSelector((state) => state.venues);
  const bookingsState = useSelector((state) => state.bookings || state.venues);
  const regState = useSelector((state) => state.registrations);

  const events = eventsState?.mainEvents || eventsState?.items || [];
  const venues = venuesState?.venues || venuesState?.items || [];
  const bookings = bookingsState?.venueRequests || bookingsState?.items || [];
  const registrations = regState?.mainRegistrations || regState?.items || [];

  // Compute category statistics for Pie Chart
  const categoryCountMap = {};
  (events || []).forEach((e) => {
    categoryCountMap[e.category] = (categoryCountMap[e.category] || 0) + 1;
  });
  const categoryData = Object.keys(categoryCountMap).map((cat) => ({
    name: cat,
    value: categoryCountMap[cat],
  }));

  // Recharts color palette aligned with requested theme
  const THEME_COLORS = ['#116466', '#D9B08C', '#2C3531', '#FFCB9A', '#187e81', '#0b4748'];

  // Attendance stats for Bar Chart
  const attendanceData = events.slice(0, 5).map((e) => {
    const eventRegs = registrations.filter(
      (r) => r.eventId === e.id && r.registrationStatus === 'confirmed'
    );
    const present = eventRegs.filter((r) => r.attendanceStatus === 'present').length;
    return {
      name: e.title.split(' ')[0] + ' ' + (e.title.split(' ')[1] || ''),
      registered: eventRegs.length,
      present,
    };
  });

  // Booking trends mock data
  const monthlyTrends = [
    { month: 'Jul', bookings: 4, registrations: 120 },
    { month: 'Aug', bookings: 8, registrations: 340 },
    { month: 'Sep', bookings: 12, registrations: 480 },
    { month: 'Oct', bookings: 9, registrations: 410 },
    { month: 'Nov', bookings: 15, registrations: 620 },
    { month: 'Dec', bookings: 18, registrations: 710 },
  ];

  const pendingCount = bookings.filter((b) => b.status === 'pending').length;

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-brand-teal to-brand-tealDark rounded-3xl p-6 sm:p-8 text-white shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-bold uppercase tracking-widest bg-white/20 px-2.5 py-0.5 rounded-full text-brand-peach">
              System Administration
            </span>
            <span className="text-xs text-brand-mint">Institution Overview</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            EventEase Command Center
          </h1>
          <p className="text-xs sm:text-sm text-brand-mint mt-1 max-w-xl">
            Real-time analytics for campus venues, student registrations, faculty clearance queues, and QR gate admissions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/reports">
            <Button variant="secondary" size="md">
              Full Analytics
            </Button>
          </Link>
          <Link to="/approvals">
            <Button variant="outline" size="md" className="bg-white/10 text-white border-white/20 hover:bg-white/20">
              Clear Queue
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Events"
          value={events.length}
          subtitle="Campus organized"
          icon={Calendar}
          color="teal"
        />
        <StatCard
          title="Campus Venues"
          value={venues.length}
          subtitle="Active facilities"
          icon={Building}
          color="sand"
        />
        <StatCard
          title="Total Registrations"
          value={registrations.length}
          subtitle="Student passes"
          icon={Ticket}
          color="peach"
        />
        <StatCard
          title="Pending Requests"
          value={pendingCount}
          subtitle="Action required"
          icon={Clock}
          color="rose"
        />
        <StatCard
          title="Total Bookings"
          value={bookings.length}
          subtitle="Venue schedules"
          icon={CheckCircle2}
          color="emerald"
        />
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Trend Area Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-subtle space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-brand-dark">
                Registration & Booking Growth
              </h3>
              <p className="text-xs text-slate-500">Monthly student participation trend</p>
            </div>
            <div className="p-2 rounded-lg bg-brand-mint/40 text-brand-teal">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrends}>
                <defs>
                  <linearGradient id="regGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#116466" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#116466" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="registrations"
                  stroke="#116466"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#regGrad)"
                  name="Student Registrations"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown Pie Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-subtle space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-brand-dark">
                Events by Category
              </h3>
              <p className="text-xs text-slate-500">Distribution of campus activities</p>
            </div>
            <div className="p-2 rounded-lg bg-brand-sand/30 text-amber-800">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={THEME_COLORS[index % THEME_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Event Attendance Comparison Bar Chart */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-subtle space-y-4">
        <div>
          <h3 className="text-base font-bold text-brand-dark">
            Registered vs. Attended Turnout
          </h3>
          <p className="text-xs text-slate-500">
            Attendance verification comparison across recent events
          </p>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={attendanceData}>
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Bar dataKey="registered" fill="#D9B08C" name="Total Registered" radius={[4, 4, 0, 0]} />
              <Bar dataKey="present" fill="#116466" name="Checked In (Present)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
