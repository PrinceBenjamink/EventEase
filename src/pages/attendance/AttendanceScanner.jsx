import React, { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { useSelector, useDispatch } from 'react-redux';
import { checkInAttendee } from '../../store/slices/registrationsSlice';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import {
  QrCode,
  Camera,
  CheckCircle2,
  AlertCircle,
  Hash,
  User,
  MapPin,
  Calendar,
  Sparkles,
  RefreshCw,
  Search,
} from 'lucide-react';
import { toast } from 'sonner';

export const AttendanceScanner = () => {
  const dispatch = useDispatch();
  const regState = useSelector((state) => state.registrations);
  const eventsState = useSelector((state) => state.events);
  const registrations = regState?.mainRegistrations || regState?.items || [];
  const events = eventsState?.mainEvents || eventsState?.items || [];

  const [manualCode, setManualCode] = useState('');
  const [selectedEventId, setSelectedEventId] = useState(events[0]?.id || 'all');
  const [scannedResult, setScannedResult] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scannerActive, setScannerActive] = useState(true);

  const scannerRef = useRef(null);

  // Statistics calculation
  const targetRegistrations = registrations.filter(
    (r) =>
      r.registrationStatus === 'confirmed' &&
      (selectedEventId === 'all' || r.eventId === selectedEventId)
  );

  const totalRegistered = targetRegistrations.length;
  const presentCount = targetRegistrations.filter(
    (r) => r.attendanceStatus === 'present'
  ).length;
  const absentCount = totalRegistered - presentCount;
  const attendancePercentage = totalRegistered
    ? Math.round((presentCount / totalRegistered) * 100)
    : 0;

  // Process a ticket code (whether from camera scanner or manual entry)
  const processCheckIn = async (code) => {
    if (!code || isProcessing) return;
    setIsProcessing(true);

    try {
      const result = await dispatch(checkInAttendee(code)).unwrap();
      setScannedResult({
        success: true,
        data: result,
        message: `Check-in Verified! Marked ${result.studentName} as PRESENT.`,
      });
      toast.success(`Check-in Successful: ${result.studentName} (${result.ticketId})`);
    } catch (err) {
      setScannedResult({
        success: false,
        message: err.message || 'Check-in failed. Invalid ticket.',
      });
      toast.error(err.message || 'Check-in failed');
    } finally {
      setIsProcessing(false);
    }
  };

  // Initialize html5-qrcode scanner
  useEffect(() => {
    let html5QrcodeScanner = null;

    if (scannerActive) {
      try {
        html5QrcodeScanner = new Html5QrcodeScanner(
          'qr-reader',
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            rememberLastUsedCamera: true,
          },
          /* verbose= */ false
        );

        html5QrcodeScanner.render(
          (decodedText) => {
            processCheckIn(decodedText);
          },
          (error) => {
            // ignore constant background scanning frames
          }
        );
      } catch (e) {
        console.warn('Camera scanner initialization notice:', e);
      }
    }

    return () => {
      if (html5QrcodeScanner) {
        html5QrcodeScanner.clear().catch((err) => console.log(err));
      }
    };
  }, [scannerActive]);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (manualCode.trim()) {
      processCheckIn(manualCode.trim());
      setManualCode('');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <PageHeader
        title="QR Attendance & Check-In Scanner"
        subtitle="Live camera QR code scanner with manual fallback for gate registration verification"
      />

      {/* Target Event Filter & Live Attendance Progress */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-subtle space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1 max-w-md">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Active Check-In Event
            </label>
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="w-full rounded-xl text-sm font-semibold bg-slate-50 border border-slate-200 text-brand-dark py-2 px-3 focus:outline-none focus:border-brand-teal"
            >
              <option value="all">All Campus Events</option>
              {events.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.title} ({e.date})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-6 text-center">
            <div>
              <span className="text-xs text-slate-400 block font-medium">Total Registered</span>
              <span className="text-xl font-bold text-brand-dark">{totalRegistered}</span>
            </div>
            <div>
              <span className="text-xs text-slate-400 block font-medium">Present</span>
              <span className="text-xl font-bold text-emerald-600">{presentCount}</span>
            </div>
            <div>
              <span className="text-xs text-slate-400 block font-medium">Turnout</span>
              <span className="text-xl font-bold text-brand-teal">{attendancePercentage}%</span>
            </div>
          </div>
        </div>

        {/* Attendance progress bar */}
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-brand-teal transition-all duration-500 rounded-full"
            style={{ width: `${attendancePercentage}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Camera Scanner Box */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-subtle space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Camera className="w-5 h-5 text-brand-teal" />
              <h3 className="text-base font-bold text-brand-dark">
                Camera QR Scanner
              </h3>
            </div>
            <button
              onClick={() => setScannerActive(!scannerActive)}
              className="text-xs font-semibold text-brand-teal hover:underline flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {scannerActive ? 'Restart Camera' : 'Turn On Camera'}
            </button>
          </div>

          <p className="text-xs text-slate-500">
            Align attendee's EventEase digital pass QR code inside the viewfinder.
          </p>

          {/* HTML5 QR Code Container */}
          <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 min-h-[280px] flex items-center justify-center">
            {scannerActive ? (
              <div id="qr-reader" className="w-full" />
            ) : (
              <div className="p-8 text-center text-xs text-slate-400">
                Camera paused. Click "Turn On Camera" above to resume.
              </div>
            )}
          </div>
        </div>

        {/* Right: Manual Verification & Scan Result Feedback */}
        <div className="space-y-6">
          {/* Manual Entry Form */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-subtle space-y-4">
            <div className="flex items-center gap-2">
              <Hash className="w-5 h-5 text-brand-teal" />
              <h3 className="text-base font-bold text-brand-dark">
                Manual Ticket ID Check-In
              </h3>
            </div>
            <p className="text-xs text-slate-500">
              If camera access is restricted or lighting is poor, enter the ticket ID printed on the pass.
            </p>

            <form onSubmit={handleManualSubmit} className="flex gap-2">
              <input
                type="text"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder="e.g. TKT-EVT1-9481"
                className="flex-1 rounded-xl text-sm bg-slate-50 border border-slate-200 text-brand-dark px-3 py-2.5 font-mono uppercase focus:outline-none focus:bg-white focus:border-brand-teal focus:ring-1 focus:ring-brand-teal"
              />
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isProcessing}
              >
                Verify & Mark
              </Button>
            </form>

            {/* Quick demo click chips */}
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                Click sample tickets to test:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {registrations.slice(0, 4).map((r) => (
                  <button
                    key={r.ticketId}
                    type="button"
                    onClick={() => processCheckIn(r.ticketId)}
                    className="text-[11px] font-mono font-semibold px-2 py-1 rounded bg-slate-100 hover:bg-brand-mint/60 hover:text-brand-teal text-slate-700 transition-colors border border-slate-200"
                  >
                    {r.ticketId} ({r.studentName.split(' ')[0]})
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Last Scanned Result Presentation */}
          {scannedResult && (
            <div
              className={`p-5 rounded-2xl border shadow-card transition-all ${
                scannedResult.success
                  ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                  : 'bg-rose-50/70 border-rose-200 text-rose-950'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`p-2 rounded-full flex-shrink-0 ${
                    scannedResult.success
                      ? 'bg-emerald-600 text-white'
                      : 'bg-rose-600 text-white'
                  }`}
                >
                  {scannedResult.success ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <AlertCircle className="w-5 h-5" />
                  )}
                </div>

                <div className="flex-1">
                  <h4 className="font-bold text-sm">
                    {scannedResult.success ? 'Attendance Verified' : 'Check-In Blocked'}
                  </h4>
                  <p className="text-xs mt-0.5 leading-relaxed">
                    {scannedResult.message}
                  </p>

                  {scannedResult.success && scannedResult.data && (
                    <div className="mt-3 p-3 bg-white/90 rounded-xl border border-emerald-200/60 text-xs text-brand-dark space-y-1">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Attendee:</span>
                        <span className="font-bold">{scannedResult.data.studentName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Register Number:</span>
                        <span className="font-mono">{scannedResult.data.registerNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Department:</span>
                        <span>{scannedResult.data.department}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Event:</span>
                        <span className="font-semibold truncate max-w-[200px]">
                          {scannedResult.data.eventTitle}
                        </span>
                      </div>
                      <div className="flex justify-between pt-1 border-t border-slate-100">
                        <span className="text-slate-500">Timestamp:</span>
                        <span className="font-bold text-emerald-700">
                          {scannedResult.data.checkedInAt}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
