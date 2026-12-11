import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { QRCodeSVG } from 'qrcode.react';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { markSubEventAttendance } from '../../store/slices/registrationsSlice';
import {
  QrCode,
  CheckCircle2,
  AlertCircle,
  Hash,
  Users,
  MapPin,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';

export const SubEventAttendance = () => {
  const dispatch = useDispatch();
  const { subEvents } = useSelector((state) => state.events);
  const { subRegistrations } = useSelector((state) => state.registrations);

  const [selectedSubEventId, setSelectedSubEventId] = useState(subEvents[0]?.id || '');
  const [ticketInput, setTicketInput] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const activeSubEvent = subEvents.find((s) => s.id === selectedSubEventId) || subEvents[0];

  // Participants registered for this sub-event
  const eventParticipants = subRegistrations.filter(
    (r) => r.subEventId === activeSubEvent?.id && r.registrationStatus === 'confirmed'
  );

  const presentCount = eventParticipants.filter((r) => r.attendanceStatus === 'present').length;
  const attendanceRate = eventParticipants.length
    ? Math.round((presentCount / eventParticipants.length) * 100)
    : 0;

  const handleVerifyAttendance = async (ticketCode) => {
    if (!ticketCode || isProcessing) return;
    setIsProcessing(true);

    try {
      const res = await dispatch(
        markSubEventAttendance({
          subTicketOrRegNo: ticketCode,
          subEventId: activeSubEvent.id,
        })
      ).unwrap();

      setScanResult({
        success: true,
        data: res,
        message: `Verified! ${res.studentName} marked PRESENT for ${activeSubEvent.name}.`,
      });
      toast.success(`Marked Present: ${res.studentName}`);
      setTicketInput('');
    } catch (err) {
      setScanResult({
        success: false,
        message: err.message || 'Verification failed. Student ticket not registered for this sub-event.',
      });
      toast.error(err.message || 'Verification failed');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <PageHeader
        title="Sub-Event Attendance Management"
        subtitle="Generate the unique sub-event attendance QR code and scan student sub-event tickets"
      />

      {/* Sub-event Selector & Live Stats */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-subtle flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="flex-1 max-w-md">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            Active Sub-Event Session
          </label>
          <select
            value={selectedSubEventId}
            onChange={(e) => {
              setSelectedSubEventId(e.target.value);
              setScanResult(null);
            }}
            className="w-full rounded-xl text-sm font-semibold bg-slate-50 border border-slate-200 text-brand-dark py-2 px-3 focus:outline-none focus:border-brand-teal"
          >
            {subEvents.map((se) => (
              <option key={se.id} value={se.id}>
                {se.name} ({se.eventDate})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-6 text-center">
          <div>
            <span className="text-xs text-slate-400 block font-medium">Registered</span>
            <span className="text-xl font-bold text-brand-dark">{eventParticipants.length}</span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">Present</span>
            <span className="text-xl font-bold text-emerald-600">{presentCount}</span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">Attendance Rate</span>
            <span className="text-xl font-bold text-brand-teal">{attendanceRate}%</span>
          </div>
        </div>
      </div>

      {/* Grid: QR Type 3 Display & Ticket Verifier */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: QR Type 3 — Sub-Event Attendance QR Code */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-subtle space-y-4 text-center">
          <div>
            <span className="text-[10px] font-bold tracking-widest uppercase bg-purple-100 text-purple-800 px-2.5 py-0.5 rounded-full inline-block mb-1">
              QR Type 3 — Sub-Event Attendance QR
            </span>
            <h3 className="text-base font-bold text-brand-dark">
              {activeSubEvent?.name}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Venue: {activeSubEvent?.venueName} • {activeSubEvent?.eventDate}
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 inline-block shadow-sm">
            <QRCodeSVG
              value={activeSubEvent?.attendanceSessionCode || 'ATT-SE-2027'}
              size={180}
              level="H"
              fgColor="#2C3531"
              includeMargin={false}
            />
          </div>

          <div>
            <span className="font-mono text-xs font-bold px-3 py-1 bg-brand-mint text-brand-teal rounded-lg inline-block">
              Session Code: {activeSubEvent?.attendanceSessionCode}
            </span>
            <p className="text-[11px] text-slate-400 mt-2 max-w-xs mx-auto">
              Project this QR on the hall screen for registered students to scan, or use the scanner on the right to scan student passes.
            </p>
          </div>
        </div>

        {/* Right: Ticket Scanning & Verification */}
        <div className="space-y-4">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-subtle space-y-4">
            <div>
              <span className="text-[10px] font-bold tracking-widest uppercase bg-brand-sand/30 text-amber-900 px-2.5 py-0.5 rounded-full inline-block mb-1">
                Scan / Enter Student Sub-Event Pass (QR Type 2)
              </span>
              <h3 className="text-base font-bold text-brand-dark">
                Check-In Student Ticket
              </h3>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleVerifyAttendance(ticketInput);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={ticketInput}
                onChange={(e) => setTicketInput(e.target.value)}
                placeholder="e.g. SE-TKT-DANCE-7812"
                className="flex-1 rounded-xl text-xs bg-slate-50 border border-slate-200 text-brand-dark px-3 py-2.5 font-mono uppercase focus:outline-none focus:border-brand-teal"
              />
              <Button type="submit" variant="primary" size="sm" isLoading={isProcessing}>
                Verify Ticket
              </Button>
            </form>

            {/* Quick demo click chips */}
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                Quick-test registered student passes:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {eventParticipants.map((p) => (
                  <button
                    key={p.ticketId}
                    type="button"
                    onClick={() => handleVerifyAttendance(p.ticketId)}
                    className="text-[10px] font-mono font-semibold px-2 py-1 rounded bg-slate-100 hover:bg-brand-mint/60 hover:text-brand-teal border border-slate-200 transition-colors"
                  >
                    {p.ticketId} ({p.studentName.split(' ')[0]})
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Feedback Card */}
          {scanResult && (
            <div
              className={`p-4 rounded-2xl border shadow-card transition-all ${
                scanResult.success
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-rose-50 border-rose-200 text-rose-950'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {scanResult.success ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
                )}
                <div>
                  <h4 className="font-bold text-xs">
                    {scanResult.success ? 'Attendance Verified' : 'Check-In Denied'}
                  </h4>
                  <p className="text-[11px] mt-0.5">{scanResult.message}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Registered Participants Roster */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-subtle space-y-3">
        <h3 className="text-sm font-bold text-brand-dark">
          Attendee Roster for {activeSubEvent?.name} ({eventParticipants.length})
        </h3>

        {eventParticipants.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">
            No students registered for this sub-event yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden text-xs">
            {eventParticipants.map((p) => (
              <div key={p.id} className="p-3 bg-white flex items-center justify-between">
                <div>
                  <span className="font-bold text-brand-dark">{p.studentName}</span>
                  <span className="text-slate-400 ml-2 font-mono">({p.registerNumber})</span>
                  <span className="text-slate-500 block text-[11px]">{p.department}</span>
                </div>
                <div className="text-right flex items-center gap-3">
                  <span className="font-mono text-brand-teal font-semibold">{p.ticketId}</span>
                  <StatusBadge status={p.attendanceStatus} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
