import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { TimeSlotSelector } from '../common/TimeSlotSelector';
import { useVenueAvailability, STANDARD_TIME_SLOTS } from '../../hooks/useVenueAvailability';
import { useBookings } from '../../hooks/useBookings';
import { useAuth } from '../../hooks/useAuth';
import { useSelector } from 'react-redux';
import { Calendar, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

const bookingSchema = z.object({
  eventName: z.string().min(5, 'Event or booking name must be at least 5 characters'),
  venueId: z.string().min(1, 'Please select a venue'),
  date: z.string().min(1, 'Booking date is required'),
  startTime: z.string().min(1, 'Start time is required'),
  endTime: z.string().min(1, 'End time is required'),
  purpose: z.string().min(10, 'Please state the purpose of the booking'),
  expectedAttendees: z.coerce.number().min(5, 'Expected attendees must be at least 5'),
  requirements: z.string().optional(),
});

export const BookingFormModal = ({
  isOpen,
  onClose,
  initialVenue = null,
  initialDate = null,
  initialSlot = null,
}) => {
  const { user } = useAuth();
  const venuesState = useSelector((state) => state.venues);
  const venues = venuesState?.venues || venuesState?.items || [];
  const { requestBooking } = useBookings();

  const [selectedDate, setSelectedDate] = useState(
    initialDate || new Date().toISOString().split('T')[0]
  );
  const [selectedVenueId, setSelectedVenueId] = useState(
    initialVenue?.id || (venues[0]?.id || 'ven_1')
  );
  const [activeSlot, setActiveSlot] = useState(initialSlot || null);

  const { slotAvailability, checkCustomInterval } = useVenueAvailability(
    selectedVenueId,
    selectedDate
  );

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      eventName: '',
      venueId: selectedVenueId,
      date: selectedDate,
      startTime: initialSlot?.startTime || '10:00',
      endTime: initialSlot?.endTime || '12:00',
      purpose: '',
      expectedAttendees: 50,
      requirements: '',
    },
  });

  const watchedStartTime = watch('startTime');
  const watchedEndTime = watch('endTime');

  // Sync date/venue when changed in form
  const handleDateChange = (e) => {
    const val = e.target.value;
    setSelectedDate(val);
    setValue('date', val);
    setActiveSlot(null);
  };

  const handleVenueChange = (e) => {
    const val = e.target.value;
    setSelectedVenueId(val);
    setValue('venueId', val);
    setActiveSlot(null);
  };

  const handleSlotSelect = (slot) => {
    setActiveSlot(slot);
    setValue('startTime', slot.startTime);
    setValue('endTime', slot.endTime);
  };

  // Real-time conflict feedback
  const conflictCheck = checkCustomInterval(watchedStartTime, watchedEndTime);

  const onSubmit = async (values) => {
    // Validate end time > start time
    if (values.endTime <= values.startTime) {
      toast.error('End time must be later than start time.');
      return;
    }

    if (conflictCheck.hasConflict) {
      toast.error(`Slot conflict! ${conflictCheck.message}`);
      return;
    }

    const selectedVenue = venues.find((v) => v.id === values.venueId);

    const payload = {
      ...values,
      venueName: selectedVenue ? selectedVenue.name : 'Selected Venue',
      requesterId: user?.id || 'usr_student',
      requesterName: user?.name || 'Anonymous Student',
      requesterRole: user?.role || 'student',
      requesterEmail: user?.email || 'student@college.edu',
    };

    try {
      await requestBooking(payload);
      reset();
      onClose();
    } catch (err) {
      // toast shown in hook
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Request Campus Venue Booking"
      subtitle="Submit venue reservation for administrative & faculty coordinator approval"
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Event / Activity Name"
          placeholder="e.g. AI Research Reading Group & Paper Discussion"
          error={errors.eventName?.message}
          {...register('eventName')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Select Venue
            </label>
            <select
              value={selectedVenueId}
              onChange={handleVenueChange}
              className="w-full rounded-lg text-sm bg-white border border-slate-200 text-brand-dark py-2 px-3 focus:outline-none focus:border-brand-teal"
            >
              {venues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.type} • {v.capacity} seats)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Booking Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={handleDateChange}
              className="w-full rounded-lg text-sm bg-white border border-slate-200 text-brand-dark py-2 px-3 focus:outline-none focus:border-brand-teal"
            />
          </div>
        </div>

        {/* Interactive Availability Slot Picker */}
        <div className="pt-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
            Available Operating Slots for this Date
          </label>
          <TimeSlotSelector
            slots={slotAvailability}
            selectedSlot={activeSlot}
            onSelectSlot={handleSlotSelect}
          />
        </div>

        {/* Time Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <Input
            label="Start Time (24h)"
            type="time"
            error={errors.startTime?.message}
            {...register('startTime')}
          />
          <Input
            label="End Time (24h)"
            type="time"
            error={errors.endTime?.message}
            {...register('endTime')}
          />
        </div>

        {/* Real-time Conflict Alert */}
        {conflictCheck.hasConflict && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>
              <strong>Booking Conflict:</strong> {conflictCheck.message}
            </span>
          </div>
        )}

        {!conflictCheck.hasConflict && conflictCheck.hasPendingOverlap && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span>{conflictCheck.message}</span>
          </div>
        )}

        {!conflictCheck.hasConflict && !conflictCheck.hasPendingOverlap && watchedStartTime && watchedEndTime && (
          <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>This slot is completely free and available for booking!</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Expected Attendees"
            type="number"
            error={errors.expectedAttendees?.message}
            {...register('expectedAttendees')}
          />

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Specific Requirements (Audio/Visual/Mics)
            </label>
            <input
              type="text"
              placeholder="e.g. 2 collar mics, projector, AC"
              className="w-full rounded-lg text-sm bg-white border border-slate-200 text-brand-dark py-2 px-3 focus:outline-none focus:border-brand-teal"
              {...register('requirements')}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Purpose of Booking
          </label>
          <textarea
            rows={2}
            placeholder="Describe the academic, club, or cultural purpose of this venue request..."
            className="w-full rounded-lg text-sm bg-white border border-slate-200 text-brand-dark p-3 focus:outline-none focus:border-brand-teal"
            {...register('purpose')}
          />
          {errors.purpose && (
            <p className="mt-1 text-xs text-rose-500">{errors.purpose.message}</p>
          )}
        </div>

        <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <Button variant="outline" size="sm" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            type="submit"
            isLoading={isSubmitting}
            disabled={conflictCheck.hasConflict}
          >
            Submit for Approval
          </Button>
        </div>
      </form>
    </Modal>
  );
};
