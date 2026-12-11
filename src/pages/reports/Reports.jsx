import React from 'react';
import { useSelector } from 'react-redux';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { Button } from '../../components/common/Button';
import {
  BarChart3,
  Download,
  Users,
  CheckCircle2,
  Building,
  Calendar,
  Percent,
  Utensils,
  ScanLine,
  Layers,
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
import { toast } from 'sonner';

export const Reports = () => {
  const { mainEvents, subEvents } = useSelector((state) => state.events);
  const { venues, venueRequests } = useSelector((state) => state.venues);
  const { mainRegistrations, subRegistrations } = useSelector((state) => state.registrations);

  // Computed metrics
  const totalMainRegistered = mainRegistrations.length;
  const verifiedGateEntries = mainRegistrations.filter((r) => r.entryStatus === 'entered').length;
  const totalFoodDistributed = mainRegistrations.filter((r) => r.foodStatus === 'collected').length;

  const gateAttendanceRate = totalMainRegistered
    ? Math.round((verifiedGateEntries / totalMainRegistered) * 100)
    : 0;

  const foodClaimRate = totalMainRegistered
    ? Math.round((totalFoodDistributed / totalMainRegistered) * 100)
    : 0;

  // Sub-event statistics
  const subEventSummary = subEvents.map((se) => {
    const regs = subRegistrations.filter(
      (r) => r.subEventId === se.id && r.registrationStatus === 'confirmed'
    );
    const present = regs.filter((r) => r.attendanceStatus === 'present').length;
    const rate = regs.length ? Math.round((present / regs.length) * 100) : 0;
    return {
      name: se.name.split(' ')[0] + ' ' + (se.name.split(' ')[1] || ''),
      registered: regs.length,
      present,
      rate,
    };
  });

  const venueStats = venues.slice(0, 6).map((v) => ({
    name: v.name.split(' ')[0] + ' ' + (v.name.split(' ')[1] || ''),
    bookings: venueRequests.filter((r) => r.venueId === v.id && r.status === 'approved').length,
    capacity: v.capacity,
  }));

  const handleExport = () => {
    toast.success('EventEase 2.0 Institutional Analytics PDF generated & downloaded!');
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Institutional Analytics & Access Control Reports"
        subtitle="End-to-end metrics on Main Event admissions, Food distribution turnout, and Sub-event contest attendances"
        actions={
          <Button variant="outline" size="md" icon={Download} onClick={handleExport}>
            Export Master Report
          </Button>
        }
      />

      {/* 4 Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Gate Turnout Rate"
          value={`${gateAttendanceRate}%`}
          subtitle="Verified through gate scanner"
          icon={ScanLine}
          color="teal"
        />
        <StatCard
          title="Food Claim Rate"
          value={`${foodClaimRate}%`}
          subtitle="Meals distributed via QR"
          icon={Utensils}
          color="sand"
        />
        <StatCard
          title="Sub-Event Entries"
          value={subRegistrations.length}
          subtitle="Competition tickets issued"
          icon={Layers}
          color="peach"
        />
        <StatCard
          title="Approved Venue Slots"
          value={venueRequests.filter((r) => r.status === 'approved').length}
          subtitle="Auditoriums & labs booked"
          icon={Building}
          color="emerald"
        />
      </div>

      {/* Comparison Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Sub-event Attendance Bar Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-subtle space-y-4">
          <h3 className="text-base font-bold text-brand-dark">
            Sub-Event Registrations vs. Present Attendees
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subEventSummary}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="registered" fill="#D9B08C" name="Registered" radius={[4, 4, 0, 0]} />
                <Bar dataKey="present" fill="#116466" name="Present (QR Scanned)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Venue Allocations */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-subtle space-y-4">
          <h3 className="text-base font-bold text-brand-dark">
            Venue Allocations (Approved Sessions)
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={venueStats}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip />
                <Bar dataKey="bookings" fill="#116466" name="Approved Sub-events" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Comprehensive Sub-event Performance Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-subtle space-y-4">
        <h3 className="text-base font-bold text-brand-dark">
          Sub-Event Participation Roster & Turnout
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Sub-Event Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Venue</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-center">Registered</th>
                <th className="py-3 px-4 text-center">Present</th>
                <th className="py-3 px-4 text-right">Turnout</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-brand-dark">
              {subEvents.map((se) => {
                const regs = subRegistrations.filter(
                  (r) => r.subEventId === se.id && r.registrationStatus === 'confirmed'
                );
                const present = regs.filter((r) => r.attendanceStatus === 'present').length;
                const rate = regs.length ? Math.round((present / regs.length) * 100) : 0;

                return (
                  <tr key={se.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-bold max-w-xs truncate">{se.name}</td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-brand-teal bg-brand-mint/40 px-2 py-0.5 rounded text-[10px] uppercase">
                        {se.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500 max-w-[150px] truncate">{se.venueName}</td>
                    <td className="py-3 px-4 text-slate-500">{se.eventDate}</td>
                    <td className="py-3 px-4 text-center font-semibold">{regs.length}</td>
                    <td className="py-3 px-4 text-center font-bold text-emerald-700">{present}</td>
                    <td className="py-3 px-4 text-right font-bold text-brand-teal">{rate}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
