import React, { useState, useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { useSelector, useDispatch } from 'react-redux';
import { useAuth } from '../../hooks/useAuth';
import { verifyMainEventEntry } from '../../store/slices/registrationsSlice';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { Button } from '../../components/common/Button';
import {
  ScanLine,
  Camera,
  CheckCircle2,
  AlertTriangle,
  User,
  Hash,
  ShieldCheck,
  RefreshCw,
  Clock,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';

export const EntryVerificationScanner = () => {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const { mainRegistrations } = useSelector((state) => state.registrations);

  const [manualCode, setManualCode] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [scannerActive, setScannerActive] = useState(true);
  const [scanResult, setScanResult] = useState(null);

  // Statistics
  const totalRegistered = mainRegistrations.length;
  const verifiedEntries = mainRegistrations.filter((r) => r.entryStatus === 'entered').length;
  const remainingEntries = totalRegistered - verifiedEntries;
  const entryPercent = totalRegistered ? Math.round((verifiedEntries / totalRegistered) * 100) : 0;

  const handleProcessScan = async (code) => {
    if (!code || isProcessing) return;
    setIsProcessing(true);

    try {
      const res = await dispatch(
        verifyMainEventEntry({
          codeOrRegNo: code,
          staffName: user?.name || 'Gate Staff',
        })
      ).unwrap();

      setScanResult({
        success: true,
        data: res,
        message: `VALID ENTRY PASS! Marked ${res.studentName} as Entered.`,
      });
      toast.success(`Entry Confirmed: ${res.studentName} (${res.registerNumber})`);
      setManualCode('');
    } catch (err) {
      setScanResult({
        success: false,
        message: err.message || 'Invalid QR code. Entry denied.',
      });
      toast.error(err.message || 'Entry verification failed');
    } finally {
      setIsProcessing(false);
    }
  };

  // Initialize camera scanner
  useEffect(() => {
    let scanner = null;
    if (scannerActive) {
      try {
        scanner = new Html5QrcodeScanner(
          'gate-entry-reader',
          { fps: 10, qrbox: { width: 250, height: 250 }, rememberLastUsedCamera: true },
          false
        );
        scanner.render(
          (decoded) => handleProcessScan(decoded),
          () => {}
        );
      } catch (e) {
        console.warn('Scanner init:', e);
      }
    }
    return () => {
      if (scanner) scanner.clear().catch((e) => console.log(e));
    };
  }, [scannerActive]);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <PageHeader
        title="College Main Gate Entry Verification"
        subtitle="Registration Staff scanner verifying Main Event Entry passes (QR Type 1) with instant duplicate prevention"
      />

      {/* KPI Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Registered"
          value={totalRegistered}
          subtitle="All students"
          icon={User}
          color="teal"
        />
        <StatCard
          title="Verified In Gate"
          value={verifiedEntries}
          subtitle="Turnout through gate"
          icon={CheckCircle2}
          color="emerald"
        />
        <StatCard
          title="Pending Inflow"
          value={remainingEntries}
          subtitle="Yet to arrive"
          icon={Clock}
          color="sand"
        />
        <StatCard
          title="Campus Gate Rate"
          value={`${entryPercent}%`}
          subtitle="Attendance percentage"
          icon={ScanLine}
          color="peach"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Camera Scanner */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-subtle space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Camera className="w-5 h-5 text-brand-teal" />
              <h3 className="text-base font-bold text-brand-dark">
                Gate Camera Viewfinder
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
            Scan student's <strong>Main Event Entry Pass (QR Type 1)</strong> on their mobile screen or printed pass.
          </p>

          <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 min-h-[280px] flex items-center justify-center">
            {scannerActive ? (
              <div id="gate-entry-reader" className="w-full" />
            ) : (
              <div className="p-8 text-center text-xs text-slate-400">Camera paused.</div>
            )}
          </div>
        </div>

        {/* Right: Manual Lookup & Result Card */}
        <div className="space-y-4">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-subtle space-y-4">
            <h3 className="text-base font-bold text-brand-dark flex items-center gap-2">
              <Hash className="w-5 h-5 text-brand-teal" />
              <span>Manual Entry Pass Lookup</span>
            </h3>

            <p className="text-xs text-slate-500">
              Enter the student's 12-digit Register Number or Main Event Pass Code if camera is unavailable.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleProcessScan(manualCode);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder="e.g. ME-ENTRY-INF27-9481 or 711523104088"
                className="flex-1 rounded-xl text-xs bg-slate-50 border border-slate-200 text-brand-dark px-3 py-2.5 font-mono uppercase focus:outline-none focus:border-brand-teal"
              />
              <Button type="submit" variant="primary" size="sm" isLoading={isProcessing}>
                Verify Entry
              </Button>
            </form>

            {/* Quick Demo Test Passes */}
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                Click sample passes to test scanner:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {mainRegistrations.map((r) => (
                  <button
                    key={r.entryTicketId}
                    type="button"
                    onClick={() => handleProcessScan(r.entryTicketId)}
                    className="text-[10px] font-mono font-semibold px-2 py-1 rounded bg-slate-100 hover:bg-brand-mint/60 hover:text-brand-teal border border-slate-200 transition-colors"
                  >
                    {r.entryTicketId} ({r.studentName.split(' ')[0]})
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Verification Result Banner */}
          {scanResult && (
            <div
              className={`p-5 rounded-2xl border shadow-card transition-all ${
                scanResult.success
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-rose-50 border-rose-200 text-rose-950'
              }`}
            >
              <div className="flex items-start gap-3">
                {scanResult.success ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 flex-shrink-0" />
                ) : (
                  <AlertTriangle className="w-6 h-6 text-rose-600 flex-shrink-0" />
                )}

                <div className="flex-1">
                  <h4 className="font-bold text-sm">
                    {scanResult.success ? 'Verified Campus Admission' : 'Entry Clearance Denied'}
                  </h4>
                  <p className="text-xs mt-0.5">{scanResult.message}</p>

                  {scanResult.success && scanResult.data && (
                    <div className="mt-3 p-3 bg-white/95 rounded-xl border border-emerald-200 text-xs text-brand-dark space-y-1">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Student:</span>
                        <span className="font-bold">{scanResult.data.studentName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Register Number:</span>
                        <span className="font-mono">{scanResult.data.registerNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Department:</span>
                        <span>{scanResult.data.department}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Main Event:</span>
                        <span className="font-semibold">{scanResult.data.mainEventName}</span>
                      </div>
                      <div className="flex justify-between pt-1 border-t border-slate-100">
                        <span className="text-slate-500">Verified By:</span>
                        <span className="font-bold text-emerald-700">
                          {scanResult.data.entryStaffName} at {scanResult.data.entryTimestamp}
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
