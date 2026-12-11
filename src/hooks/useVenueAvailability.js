import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { checkTimeOverlap } from '../services/venueService';

export const STANDARD_TIME_SLOTS = [
  { id: 'slot-1', startTime: '08:00', endTime: '10:00', label: '08:00 AM – 10:00 AM' },
  { id: 'slot-2', startTime: '10:00', endTime: '12:00', label: '10:00 AM – 12:00 PM' },
  { id: 'slot-3', startTime: '12:00', endTime: '14:00', label: '12:00 PM – 02:00 PM' },
  { id: 'slot-4', startTime: '14:00', endTime: '16:00', label: '02:00 PM – 04:00 PM' },
  { id: 'slot-5', startTime: '16:00', endTime: '18:00', label: '04:00 PM – 06:00 PM' },
  { id: 'slot-6', startTime: '18:00', endTime: '20:00', label: '06:00 PM – 08:00 PM' },
];

export const useVenueAvailability = (venueId, selectedDate) => {
  const { venueRequests } = useSelector((state) => state.venues);

  const slotAvailability = useMemo(() => {
    if (!venueId || !selectedDate) return [];

    const dateBookings = venueRequests.filter(
      (b) => b.venueId === venueId && b.date === selectedDate
    );

    return STANDARD_TIME_SLOTS.map((slot) => {
      const approvedBooking = dateBookings.find(
        (b) =>
          b.status === 'approved' &&
          checkTimeOverlap(slot.startTime, slot.endTime, b.startTime, b.endTime)
      );

      const pendingBooking = dateBookings.find(
        (b) =>
          b.status === 'pending' &&
          checkTimeOverlap(slot.startTime, slot.endTime, b.startTime, b.endTime)
      );

      let status = 'available'; // Green
      let activeBooking = null;

      if (approvedBooking) {
        status = 'booked'; // Red
        activeBooking = approvedBooking;
      } else if (pendingBooking) {
        status = 'pending'; // Yellow
        activeBooking = pendingBooking;
      }

      return {
        ...slot,
        status,
        booking: activeBooking,
      };
    });
  }, [venueId, selectedDate, venueRequests]);

  const checkCustomInterval = (startTime, endTime) => {
    if (!venueId || !selectedDate || !startTime || !endTime) {
      return { hasConflict: false };
    }

    const dateBookings = venueRequests.filter(
      (b) => b.venueId === venueId && b.date === selectedDate
    );

    const approvedConflict = dateBookings.find(
      (b) =>
        b.status === 'approved' &&
        checkTimeOverlap(startTime, endTime, b.startTime, b.endTime)
    );

    if (approvedConflict) {
      return {
        hasConflict: true,
        type: 'approved',
        conflictWith: approvedConflict,
        message: `Conflicts with confirmed reservation "${approvedConflict.subEventName || approvedConflict.eventName}" (${approvedConflict.startTime}–${approvedConflict.endTime})`,
      };
    }

    const pendingConflict = dateBookings.find(
      (b) =>
        b.status === 'pending' &&
        checkTimeOverlap(startTime, endTime, b.startTime, b.endTime)
    );

    if (pendingConflict) {
      return {
        hasConflict: false,
        hasPendingOverlap: true,
        type: 'pending',
        conflictWith: pendingConflict,
        message: `Note: "${pendingConflict.subEventName || pendingConflict.eventName}" is currently pending Super Admin clearance for this slot.`,
      };
    }

    return { hasConflict: false };
  };

  return {
    slotAvailability,
    checkCustomInterval,
    venueBookings: venueRequests.filter((b) => b.venueId === venueId && b.date === selectedDate),
  };
};
