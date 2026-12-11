import React from 'react';
import { useSelector } from 'react-redux';
import { useAuth } from '../../hooks/useAuth';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Calendar, CheckCircle2, QrCode, Clock, Percent } from 'lucide-react';

export const StudentAttendanceHistory = () => {
  const { user } = useAuth();
  const { mainRegistrations, subRegistrations } = useSelector((state) => state.registrations);

  const studentMain = mainRegistrations.filter((r) => r.studentId === user?.id);
  const studentSub = subRegistrations.filter((r) => r.studentId === user?.id);

  const attendedSub = studentSub.filter((r) => r.attendanceStatus === 'present');
  const attendanceRate = studentSub.length
    ? Math.round((attendedSub.length / studentSub.length) * 100)
    : 0;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <PageHeader
        title="Student Event & Attendance History"
        subtitle="Track your collegiate participation, festival gate entries, and competition attendances"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Main Events Registered"
          value={studentMain.length}
          subtitle="Fest registrations"
          icon={Calendar}
          color="teal"
        />
        <StatCard
          title="Sub-events Registered"
          value={studentSub.length}
          subtitle="Contests & sessions"
          icon={QrCode}
          color="sand"
        />
        <StatCard
          title="Contests Attended"
          value={attendedSub.length}
          subtitle="Checked in via QR"
          icon={CheckCircle2}
          color="emerald"
        />
        <StatCard
          title="Attendance Rate"
          value={`${attendanceRate}%`}
          subtitle="Participation record"
          icon={Percent}
          color="peach"
        />
      </div>

      {/* Main Event Gate Entry History */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-subtle space-y-4">
        <h3 className="text-sm font-bold text-brand-dark uppercase tracking-wider">
          Main Event College Entry & Lunch Records
        </h3>

        {studentMain.length === 0 ? (
          <p className="text-xs text-slate-400 py-3">No main event registrations found.</p>
        ) : (
          <div className="space-y-2.5">
            {studentMain.map((m) => (
              <div
                key={m.id}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <span className="font-bold text-brand-dark block text-sm">
                    {m.mainEventName}
                  </span>
                  <span className="font-mono text-brand-teal font-semibold">
                    Pass: {m.entryTicketId}
                  </span>
                  <span className="text-slate-400 ml-2">• Reg Date: {m.registrationDate}</span>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Gate Status</span>
                    <span className={`font-bold ${m.entryStatus === 'entered' ? 'text-emerald-700' : 'text-slate-600'}`}>
                      {m.entryStatus === 'entered' ? `Entered (${m.entryTimestamp})` : 'Not Checked In'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Lunch Box</span>
                    <span className={`font-bold ${m.foodStatus === 'collected' ? 'text-amber-800' : 'text-emerald-700'}`}>
                      {m.foodStatus === 'collected' ? `Collected (${m.foodCollectedAt})` : 'Eligible'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sub-event Contests Attendance */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-subtle space-y-4">
        <h3 className="text-sm font-bold text-brand-dark uppercase tracking-wider">
          Individual Sub-event Contests & Sessions
        </h3>

        {studentSub.length === 0 ? (
          <p className="text-xs text-slate-400 py-3">No sub-event registrations found.</p>
        ) : (
          <div className="space-y-2.5">
            {studentSub.map((s) => (
              <div
                key={s.id}
                className="p-3.5 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <span className="font-bold text-brand-dark block text-sm">{s.subEventName}</span>
                  <span className="text-slate-500">{s.venueName} • Date: {s.eventDate}</span>
                  <span className="block font-mono text-purple-700 font-semibold mt-0.5">
                    Ticket: {s.ticketId}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <StatusBadge status={s.attendanceStatus} />
                  {s.attendedAt && (
                    <span className="text-[11px] text-slate-400">At {s.attendedAt}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
