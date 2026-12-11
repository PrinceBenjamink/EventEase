import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useAuth } from '../../hooks/useAuth';
import { registerForMainEvent, registerForSubEvent } from '../../store/slices/registrationsSlice';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { QRCodeSVG } from 'qrcode.react';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  ArrowLeft,
  QrCode,
  ShieldCheck,
  Utensils,
  CheckCircle2,
  AlertCircle,
  Download,
  Printer,
  Sparkles,
  Layers,
} from 'lucide-react';
import { toast } from 'sonner';

export const EventDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { user, isStudent } = useAuth();

  const { mainEvents, subEvents } = useSelector((state) => state.events);
  const { mainRegistrations, subRegistrations } = useSelector((state) => state.registrations);

  const [activeTicketModal, setActiveTicketModal] = useState(null);
  const [isRegisteringMain, setIsRegisteringMain] = useState(false);
  const [registeringSubId, setRegisteringSubId] = useState(null);

  const mainEvent = mainEvents.find((e) => e.id === id);

  if (!mainEvent) {
    return (
      <div className="text-center py-16">
        <h2 className="text-xl font-bold text-brand-dark">Main Event Not Found</h2>
        <Link to="/events" className="mt-4 inline-block">
          <Button variant="outline" size="sm" icon={ArrowLeft}>
            Back to Events
          </Button>
        </Link>
      </div>
    );
  }

  // Related Sub-events
  const relatedSubEvents = subEvents.filter((s) => s.parentMainEventId === mainEvent.id);

  // Check if current student registered for Main Event
  const studentMainReg = mainRegistrations.find(
    (r) => r.mainEventId === mainEvent.id && r.studentId === user?.id && r.registrationStatus === 'confirmed'
  );
  const isRegisteredForMain = !!studentMainReg;

  // Handler for Main Event Registration (generates QR Type 1)
  const handleRegisterMain = async () => {
    if (!user) {
      toast.error('Please log in to register.');
      return;
    }
    setIsRegisteringMain(true);
    try {
      const reg = await dispatch(
        registerForMainEvent({ mainEventId: mainEvent.id, student: user })
      ).unwrap();
      toast.success('Main Event Registration Confirmed! Your Gate Entry QR pass is ready.');
      setActiveTicketModal({ type: 'main', data: reg });
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    } finally {
      setIsRegisteringMain(false);
    }
  };

  // Handler for Sub-Event Registration (generates QR Type 2)
  const handleRegisterSub = async (subEvent) => {
    if (!user) {
      toast.error('Please log in to register.');
      return;
    }
    setRegisteringSubId(subEvent.id);
    try {
      const subReg = await dispatch(
        registerForSubEvent({ subEventId: subEvent.id, student: user })
      ).unwrap();
      toast.success(`Registered for ${subEvent.name}! Sub-event competition ticket generated.`);
      setActiveTicketModal({ type: 'sub', data: subReg });
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    } finally {
      setRegisteringSubId(null);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Back button */}
      <div>
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-brand-teal transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All College Festivals</span>
        </Link>
      </div>

      {/* Main Event Showcase Banner */}
      <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-card">
        <div className="relative h-64 sm:h-80 w-full overflow-hidden bg-slate-900">
          <img
            src={mainEvent.banner}
            alt={mainEvent.name}
            className="w-full h-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/95 via-brand-dark/40 to-transparent" />

          <div className="absolute bottom-6 left-6 right-6 text-white">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider bg-white/20 backdrop-blur-md px-3 py-1 rounded-md text-white">
                {mainEvent.category}
              </span>
              <StatusBadge status={mainEvent.status} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
              {mainEvent.name}
            </h1>
          </div>
        </div>

        {/* Main Event Overview and Registration CTA */}
        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-5">
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                About the Festival
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {mainEvent.description}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <div className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-brand-teal" />
                <div>
                  <span className="text-slate-400 block font-medium">Festival Dates</span>
                  <span className="font-bold text-brand-dark">{mainEvent.startDate} to {mainEvent.endDate}</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-brand-teal" />
                <div>
                  <span className="text-slate-400 block font-medium">Campus Location</span>
                  <span className="font-bold text-brand-dark">{mainEvent.location}</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4 text-brand-teal" />
                <div>
                  <span className="text-slate-400 block font-medium">Registered Attendees</span>
                  <span className="font-bold text-brand-dark">{mainEvent.registeredCount} / {mainEvent.capacity}</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-brand-teal" />
                <div>
                  <span className="text-slate-400 block font-medium">Reg Deadline</span>
                  <span className="font-bold text-brand-dark">{mainEvent.registrationDeadline}</span>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 leading-relaxed">
              <strong>College Policy & Rules:</strong> {mainEvent.rules}
            </div>
          </div>

          {/* Right Action Card: Main Event Pass Status */}
          <div className="p-5 rounded-2xl border border-slate-200/90 bg-slate-50/50 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
              Main Event Entry & Food Pass
            </span>

            {isRegisteredForMain ? (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Registered for Main Event</span>
                  </div>
                  <span className="font-mono text-[11px] block text-brand-teal">
                    Ticket #{studentMainReg.entryTicketId}
                  </span>
                </div>

                <Button
                  variant="primary"
                  size="md"
                  icon={QrCode}
                  className="w-full"
                  onClick={() => setActiveTicketModal({ type: 'main', data: studentMainReg })}
                >
                  View Main Entry QR
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-slate-500 leading-relaxed">
                  Register for the overall college festival to obtain your verified <strong>Gate Entry QR Pass</strong> and qualify for <strong>free lunch distribution</strong>.
                </p>

                <Button
                  variant="primary"
                  size="md"
                  className="w-full shadow-md"
                  isLoading={isRegisteringMain}
                  onClick={handleRegisterMain}
                >
                  Register for Main Event
                </Button>
              </div>
            )}

            <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-400 space-y-1">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-brand-teal" /> Scanned by Registration Staff at gate
              </span>
              <span className="flex items-center gap-1">
                <Utensils className="w-3 h-3 text-brand-teal" /> Scanned by Food Staff at lunch counter
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Events Section Under This Main Event */}
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-brand-dark flex items-center gap-2">
              <Layers className="w-5 h-5 text-brand-teal" />
              <span>Competitions & Sub-events ({relatedSubEvents.length})</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Approved competitions organized under {mainEvent.name}. Register individually for each contest.
            </p>
          </div>
        </div>

        {relatedSubEvents.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs text-slate-400">
            No sub-events scheduled under this festival yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {relatedSubEvents.map((sub) => {
              const isSubRegistered = subRegistrations.some(
                (r) => r.subEventId === sub.id && r.studentId === user?.id && r.registrationStatus === 'confirmed'
              );
              const subUserReg = subRegistrations.find(
                (r) => r.subEventId === sub.id && r.studentId === user?.id
              );
              const isFull = sub.registeredCount >= sub.maxParticipants;

              return (
                <div
                  key={sub.id}
                  className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-subtle hover:shadow-card transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-36 overflow-hidden bg-slate-900">
                      <img src={sub.banner} alt={sub.name} className="w-full h-full object-cover opacity-90" />
                      <div className="absolute top-3 left-3">
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-white/95 px-2 py-0.5 rounded text-brand-dark shadow-sm">
                          {sub.category}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 space-y-2.5">
                      <h4 className="font-bold text-sm text-brand-dark leading-snug line-clamp-2">
                        {sub.name}
                      </h4>

                      <div className="space-y-1 text-xs text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-brand-teal" />
                          <span>{sub.eventDate} ({sub.startTime} - {sub.endTime})</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-brand-teal flex-shrink-0" />
                          <span className="truncate">{sub.venueName}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-brand-teal" />
                          <span>{sub.registeredCount} / {sub.maxParticipants} ({sub.participationType})</span>
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                        {sub.description}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50/80 border-t border-slate-100">
                    {isSubRegistered ? (
                      <div className="space-y-2">
                        <div className="text-[11px] font-bold text-emerald-800 bg-emerald-50 p-1.5 rounded text-center border border-emerald-200">
                          ✓ Registered for this contest
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          icon={QrCode}
                          className="w-full"
                          onClick={() => setActiveTicketModal({ type: 'sub', data: subUserReg })}
                        >
                          View Contest QR
                        </Button>
                      </div>
                    ) : isFull ? (
                      <div className="text-xs font-bold text-rose-800 bg-rose-50 p-2 rounded text-center">
                        Contest Full
                      </div>
                    ) : (
                      <Button
                        variant="primary"
                        size="sm"
                        className="w-full"
                        isLoading={registeringSubId === sub.id}
                        onClick={() => handleRegisterSub(sub)}
                      >
                        Register for Sub-event
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Ticket QR Modal */}
      {activeTicketModal && (
        <Modal
          isOpen={!!activeTicketModal}
          onClose={() => setActiveTicketModal(null)}
          title={activeTicketModal.type === 'main' ? 'Main Event Entry Pass (QR Type 1)' : 'Sub-event Contest Ticket (QR Type 2)'}
          subtitle={activeTicketModal.type === 'main' ? 'Verified by Gate Staff & Food Staff' : 'Verified by Event Manager at contest desk'}
          maxWidth="max-w-md"
        >
          <div className="space-y-4">
            <div className={`p-4 rounded-2xl text-center text-white ${
              activeTicketModal.type === 'main' ? 'bg-brand-teal' : 'bg-purple-800'
            }`}>
              <span className="text-[10px] font-bold uppercase tracking-wider block opacity-80">
                {activeTicketModal.type === 'main' ? 'Sri Eshwar College Festival Pass' : 'Sub-Event Contest Pass'}
              </span>
              <h3 className="text-base font-bold mt-1">
                {activeTicketModal.data.mainEventName || activeTicketModal.data.subEventName}
              </h3>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col items-center justify-center">
              <div className="p-2.5 bg-white rounded-xl shadow-sm border border-slate-200">
                <QRCodeSVG
                  value={activeTicketModal.data.entryTicketId || activeTicketModal.data.ticketId}
                  size={150}
                  level="H"
                  fgColor={activeTicketModal.type === 'main' ? '#116466' : '#581c87'}
                />
              </div>
              <span className="font-mono text-xs font-bold mt-3 px-3 py-1 bg-white rounded border border-slate-200 text-brand-dark">
                {activeTicketModal.data.entryTicketId || activeTicketModal.data.ticketId}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-slate-400 block">Attendee:</span>
                <span className="font-bold text-brand-dark">{activeTicketModal.data.studentName}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Register #:</span>
                <span className="font-mono font-bold text-brand-dark">{activeTicketModal.data.registerNumber}</span>
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <Button variant="outline" size="sm" icon={Printer} onClick={() => window.print()} className="flex-1">
                Print
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={Download}
                onClick={() => {
                  toast.success('Ticket downloaded!');
                  setActiveTicketModal(null);
                }}
                className="flex-1"
              >
                Done
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
