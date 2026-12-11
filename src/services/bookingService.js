import {
  getBookings,
  saveBookings,
  upsertBooking,
  addNotification
} from '../utils/storage';

const delay = (ms = 150) => new Promise((resolve) => setTimeout(resolve, ms));

// Overlap condition: newStart < existingEnd && newEnd > existingStart
export const checkTimeOverlap = (start1, end1, start2, end2) => {
  // Assuming 'HH:mm' format
  const toMinutes = (timeStr) => {
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
  };
  const s1 = toMinutes(start1);
  const e1 = toMinutes(end1);
  const s2 = toMinutes(start2);
  const e2 = toMinutes(end2);

  // Strictly overlapping: s1 < e2 && e1 > s2
  // Note: consecutive intervals like 10:00-12:00 and 12:00-14:00 will evaluate to false (no conflict!)
  return s1 < e2 && e1 > s2;
};

export const bookingService = {
  async getAllBookings() {
    await delay();
    return getBookings();
  },

  async createBooking(bookingData) {
    await delay();
    const allBookings = getBookings();

    // Check conflict against APPROVED bookings for the same venue and date
    const conflicting = allBookings.find(
      (b) =>
        b.venueId === bookingData.venueId &&
        b.date === bookingData.date &&
        b.status === 'approved' &&
        checkTimeOverlap(bookingData.startTime, bookingData.endTime, b.startTime, b.endTime)
    );

    if (conflicting) {
      throw new Error(
        `Slot conflict! Venue is already booked by "${conflicting.eventName}" from ${conflicting.startTime} to ${conflicting.endTime}.`
      );
    }

    const newBooking = {
      ...bookingData,
      id: `bok_${Date.now()}`,
      status: 'pending',
      approvedBy: null,
      approvalDate: null,
      rejectionReason: null,
      createdAt: new Date().toISOString().split('T')[0],
    };

    upsertBooking(newBooking);

    addNotification({
      title: 'Booking Request Submitted',
      message: `Booking request for ${newBooking.venueName} on ${newBooking.date} submitted for faculty approval.`,
      type: 'info',
      role: 'faculty',
    });

    return newBooking;
  },

  async approveBooking(bookingId, approverName) {
    await delay();
    const allBookings = getBookings();
    const target = allBookings.find((b) => b.id === bookingId);
    if (!target) throw new Error('Booking not found');

    // Double check conflict with any already approved booking
    const conflict = allBookings.find(
      (b) =>
        b.id !== bookingId &&
        b.venueId === target.venueId &&
        b.date === target.date &&
        b.status === 'approved' &&
        checkTimeOverlap(target.startTime, target.endTime, b.startTime, b.endTime)
    );

    if (conflict) {
      throw new Error(
        `Cannot approve: Slot already taken by approved booking "${conflict.eventName}" (${conflict.startTime} - ${conflict.endTime}).`
      );
    }

    const updated = {
      ...target,
      status: 'approved',
      approvedBy: approverName || 'Faculty In-Charge',
      approvalDate: new Date().toISOString().split('T')[0],
      rejectionReason: null,
    };

    upsertBooking(updated);

    addNotification({
      title: 'Booking Approved',
      message: `Your booking for "${updated.eventName}" at ${updated.venueName} has been approved.`,
      type: 'success',
      role: 'all',
    });

    return updated;
  },

  async rejectBooking(bookingId, reason, approverName) {
    await delay();
    const allBookings = getBookings();
    const target = allBookings.find((b) => b.id === bookingId);
    if (!target) throw new Error('Booking not found');

    const updated = {
      ...target,
      status: 'rejected',
      approvedBy: approverName || 'Faculty In-Charge',
      approvalDate: new Date().toISOString().split('T')[0],
      rejectionReason: reason || 'Not specified by administrator.',
    };

    upsertBooking(updated);

    addNotification({
      title: 'Booking Rejected',
      message: `Booking for "${updated.eventName}" was rejected. Reason: ${reason}`,
      type: 'warning',
      role: 'all',
    });

    return updated;
  },
};
