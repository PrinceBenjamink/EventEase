import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { QRTicket } from '../../components/common/QRTicket';
import {
  Calendar,
  Ticket,
  Building,
  Bell,
  ArrowRight,
  Clock,
  MapPin,
  QrCode,
  Sparkles,
  Utensils,
  Layers,
} from 'lucide-react';

export const StudentDashboard = () => {
  const { user } = useAuth();
  const eventsState = useSelector((state) => state.events);
  const regState = useSelector((state) => state.registrations);
  const venuesState = useSelector((state) => state.venues);
  const notifState = useSelector((state) => state.notifications);

  const mainEvents = eventsState?.mainEvents || [];
  const subEvents = eventsState?.subEvents || [];
  const mainRegistrations = regState?.mainRegistrations || [];
  const subRegistrations = regState?.subRegistrations || [];
  const venueRequests = venuesState?.venueRequests || [];
  const notifications = notifState?.items || [];

  const [selectedTicket, setSelectedTicket] = useState(null);

  // Student's registered Main Events (QR-1)
  const myMainPasses = mainRegistrations.filter(
    (r) => r.studentId === user?.id || r.registerNumber === user?.registerNumber
  );

  // Student's registered Sub-events (QR-2)
  const mySubTickets = subRegistrations.filter(
    (r) => r.studentId === user?.id || r.registerNumber === user?.registerNumber
  );

  // Student's venue requests
  const myBookings = venueRequests.filter(
    (b) => b.requesterId === user?.id || b.managerId === user?.id
  );

  // Available sub-events student hasn't registered for yet
  const registeredSubIds = new Set(mySubTickets.map((r) => r.subEventId));
  const recommendedSubEvents = subEvents
    .filter((s) => !registeredSubIds.has(s.id) && s.status === 'published')
    .slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-brand-teal to-brand-tealDark rounded-3xl p-6 sm:p-8 text-white shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-bold uppercase tracking-widest bg-white/20 px-2.5 py-0.5 rounded-full text-brand-peach">
              SECE Student Portal
            </span>
            <span className="text-xs text-brand-mint">{user?.department || 'Engineering Student'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-xs sm:text-sm text-brand-mint mt-1 max-w-xl">
            You hold <strong className="text-white">{myMainPasses.length} Main Fest Passes</strong> and <strong className="text-white">{mySubTickets.length} Competition Tickets</strong>. Keep your digital QR passes ready for gate check-in and food distribution.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <Link to="/student/qr-tickets">
            <Button variant="secondary" size="md" icon={Ticket}>
              My QR Tickets
            </Button>
          </Link>
          <Link to="/events">
            <Button
              variant="outline"
              size="md"
              className="bg-white/10 text-white border-white/20 hover:bg-white/20"
            >
              Explore Fests
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Main Fest Entry Passes"
          value={myMainPasses.length}
          subtitle="QR Type 1 — Gate & Food"
          icon={Ticket}
          color="teal"
        />
        <StatCard
          title="Competition Tickets"
          value={mySubTickets.length}
          subtitle="QR Type 2 — Sub-events"
          icon={Layers}
          color="sand"
        />
        <StatCard
          title="Food Court Eligibility"
          value={myMainPasses.some((p) => p.foodStatus === 'eligible') ? 'Eligible' : myMainPasses.length > 0 ? 'Collected' : 'No Pass'}
          subtitle="Hot lunch meal box"
          icon={Utensils}
          color="peach"
        />
        <StatCard
          title="Notifications"
          value={notifications.filter((n) => !n.read).length}
          subtitle="Campus announcements"
          icon={Bell}
          color="emerald"
        />
      </div>

      {/* Grid: My Registered Passes & Recommended Events */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: My Active Tickets */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-subtle space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-brand-dark flex items-center gap-2">
              <Ticket className="w-5 h-5 text-brand-teal" />
              <span>My Active Access Passes</span>
            </h3>
            <Link
              to="/student/qr-tickets"
              className="text-xs text-brand-teal font-semibold hover:underline"
            >
              View all QR passes
            </Link>
          </div>

          {myMainPasses.length === 0 && mySubTickets.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              You haven't registered for any events yet. Explore INFERNO 2027 and join competitions!
            </div>
          ) : (
            <div className="space-y-3">
              {/* Main Pass */}
              {myMainPasses.map((pass) => (
                <div
                  key={pass.id}
                  className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/20 hover:border-emerald-300 transition-all flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                        QR Type 1 — Gate & Lunch Pass
                      </span>
                    </div>
                    <span className="font-bold text-sm text-brand-dark truncate block">
                      {pass.mainEventName}
                    </span>
                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-1 font-mono">
                      <span>{pass.entryTicketId}</span>
                      <span className="text-emerald-700 font-semibold">• {pass.entryStatus === 'entered' ? 'Gate Entered' : 'Not Arrived'}</span>
                    </div>
                  </div>

                  <Link to="/student/qr-tickets">
                    <Button variant="outline" size="sm" icon={QrCode}>
                      View QR
                    </Button>
                  </Link>
                </div>
              ))}

              {/* Sub-event Passes */}
              {mySubTickets.map((tkt) => (
                <div
                  key={tkt.id}
                  className="p-4 rounded-xl border border-purple-200 bg-purple-50/20 hover:border-purple-300 transition-all flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-purple-800 bg-purple-100 px-2 py-0.5 rounded">
                        QR Type 2 — Sub-Event Ticket
                      </span>
                    </div>
                    <span className="font-bold text-sm text-brand-dark truncate block">
                      {tkt.subEventName}
                    </span>
                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                      <span className="font-mono">{tkt.ticketId}</span>
                      <span>• {tkt.venueName}</span>
                    </div>
                  </div>

                  <Link to="/student/qr-tickets">
                    <Button variant="outline" size="sm" icon={QrCode}>
                      View QR
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Available Sub-Events & Competitions */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-subtle space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-brand-dark flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <span>Recommended Competitions</span>
            </h3>
            <Link to="/events" className="text-xs text-brand-teal font-semibold hover:underline">
              Explore all
            </Link>
          </div>

          <div className="space-y-3">
            {recommendedSubEvents.map((sub) => (
              <div
                key={sub.id}
                className="p-4 rounded-xl border border-slate-200/90 hover:border-brand-teal/40 transition-all flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand-teal bg-brand-mint/40 px-2 py-0.5 rounded">
                      {sub.category}
                    </span>
                    <span className="text-xs text-slate-400">{sub.eventDate}</span>
                  </div>
                  <h4 className="font-bold text-sm text-brand-dark mt-1 truncate">
                    {sub.name}
                  </h4>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {sub.venueName} ({sub.startTime} - {sub.endTime})
                  </p>
                </div>

                <Link to={`/events/${sub.parentMainEventId}`}>
                  <Button variant="primary" size="sm">
                    Register
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
