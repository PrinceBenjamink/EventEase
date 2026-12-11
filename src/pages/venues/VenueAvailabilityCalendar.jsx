import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { PageHeader } from '../../components/common/PageHeader';
import { TimeSlotSelector } from '../../components/common/TimeSlotSelector';
import { BookingFormModal } from '../../components/bookings/BookingFormModal';
import { Button } from '../../components/common/Button';
import { useVenueAvailability } from '../../hooks/useVenueAvailability';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Building,
  CheckCircle,
  Plus,
} from 'lucide-react';

export const VenueAvailabilityCalendar = () => {
  const venuesState = useSelector((state) => state.venues);
  const venues = venuesState?.venues || venuesState?.items || [];
  const [selectedVenueId, setSelectedVenueId] = useState(venues[0]?.id || 'ven_auditorium');
  const [currentDate, setCurrentDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  const selectedVenue = venues.find((v) => v.id === selectedVenueId) || venues[0] || null;

  const { slotAvailability, venueBookings } = useVenueAvailability(
    selectedVenueId,
    currentDate
  );

  // Date stepper handlers
  const handlePrevDay = () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() - 1);
    setCurrentDate(d.toISOString().split('T')[0]);
    setSelectedSlot(null);
  };

  const handleNextDay = () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + 1);
    setCurrentDate(d.toISOString().split('T')[0]);
    setSelectedSlot(null);
  };

  const handleSelectSlot = (slot) => {
    setSelectedSlot(slot);
    setIsBookingModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Campus Venue Availability Calendar"
        subtitle="Live time-slot matrix showing confirmed bookings, pending requests, and free slots"
        actions={
          <Button
            variant="primary"
            size="md"
            icon={Plus}
            onClick={() => setIsBookingModalOpen(true)}
          >
            New Booking Request
          </Button>
        }
      />

      {/* Control bar: Venue selection & Date Navigation */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-subtle flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Venue Selector */}
        <div className="flex-1 max-w-md">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            Select Venue
          </label>
          <select
            value={selectedVenueId}
            onChange={(e) => {
              setSelectedVenueId(e.target.value);
              setSelectedSlot(null);
            }}
            className="w-full rounded-xl text-sm font-semibold bg-slate-50 border border-slate-200 text-brand-dark py-2.5 px-3 focus:outline-none focus:border-brand-teal"
          >
            {venues.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} ({v.type} — {v.capacity} Seats)
              </option>
            ))}
          </select>
        </div>

        {/* Date Stepper */}
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevDay}
            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50">
            <CalendarIcon className="w-4 h-4 text-brand-teal" />
            <input
              type="date"
              value={currentDate}
              onChange={(e) => {
                setCurrentDate(e.target.value);
                setSelectedSlot(null);
              }}
              className="text-xs font-bold bg-transparent text-brand-dark focus:outline-none"
            />
          </div>

          <button
            onClick={handleNextDay}
            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Venue Overview Banner */}
      {selectedVenue && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-subtle flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={selectedVenue.image}
              alt={selectedVenue.name}
              className="w-20 h-20 rounded-xl object-cover border border-slate-100"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-brand-teal uppercase tracking-wider bg-brand-mint/50 px-2 py-0.5 rounded">
                  {selectedVenue.type}
                </span>
                <span className="text-xs text-slate-500">
                  Capacity: <strong className="text-brand-dark">{selectedVenue.capacity}</strong>
                </span>
              </div>
              <h3 className="text-lg font-bold text-brand-dark mt-1">
                {selectedVenue.name}
              </h3>
              <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>{selectedVenue.building}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 max-w-xs">
            {selectedVenue?.facilities?.map((f, i) => (
              <span
                key={i}
                className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded"
              >
                {f}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Interactive Time Slot Matrix */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-subtle space-y-4">
        <div>
          <h3 className="text-base font-bold text-brand-dark">
            Schedule for {currentDate}
          </h3>
          <p className="text-xs text-slate-500">
            Click on any available green slot to book this venue for that window.
          </p>
        </div>

        <TimeSlotSelector
          slots={slotAvailability}
          selectedSlot={selectedSlot}
          onSelectSlot={handleSelectSlot}
        />
      </div>

      {/* Confirmed & Pending bookings list for this day */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-subtle space-y-4">
        <h3 className="text-sm font-bold text-brand-dark uppercase tracking-wider">
          Day Log for {selectedVenue?.name}
        </h3>

        {venueBookings.length === 0 ? (
          <p className="text-xs text-slate-400 py-3">
            No reservations on this date. The venue is completely free throughout the day.
          </p>
        ) : (
          <div className="space-y-2">
            {venueBookings.map((b) => (
              <div
                key={b.id}
                className={`p-3.5 rounded-xl border flex items-center justify-between text-xs ${
                  b.status === 'approved'
                    ? 'border-emerald-200 bg-emerald-50/40 text-emerald-950'
                    : b.status === 'pending'
                    ? 'border-amber-200 bg-amber-50/40 text-amber-950'
                    : 'border-rose-200 bg-rose-50/40 text-rose-950'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{b.eventName}</span>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                        b.status === 'approved'
                          ? 'bg-emerald-200 text-emerald-900'
                          : b.status === 'pending'
                          ? 'bg-amber-200 text-amber-900'
                          : 'bg-rose-200 text-rose-900'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                  <p className="text-slate-500 mt-1">
                    Requester: <strong>{b.requesterName}</strong> • {b.purpose}
                  </p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1 font-bold">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {b.startTime} - {b.endTime}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    {b.expectedAttendees} Attendees
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Booking Form Modal */}
      {isBookingModalOpen && (
        <BookingFormModal
          isOpen={isBookingModalOpen}
          onClose={() => setIsBookingModalOpen(false)}
          initialVenue={selectedVenue}
          initialDate={currentDate}
          initialSlot={selectedSlot}
        />
      )}
    </div>
  );
};
