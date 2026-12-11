import { useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  submitVenueRequest,
  approveVenueRequest,
  rejectVenueRequest,
} from '../store/slices/venuesSlice';
import { toast } from 'sonner';

export const useBookings = () => {
  const dispatch = useDispatch();
  const { venueRequests } = useSelector((state) => state.venues);

  const stats = useMemo(() => {
    return {
      total: venueRequests.length,
      pending: venueRequests.filter((b) => b.status === 'pending').length,
      approved: venueRequests.filter((b) => b.status === 'approved').length,
      rejected: venueRequests.filter((b) => b.status === 'rejected').length,
    };
  }, [venueRequests]);

  const requestBooking = async (bookingData) => {
    try {
      const result = await dispatch(submitVenueRequest(bookingData)).unwrap();
      toast.success('Venue reservation request submitted! Awaiting Super Admin clearance.');
      return result;
    } catch (err) {
      toast.error(err.message || 'Failed to submit venue request');
      throw err;
    }
  };

  const handleApprove = async (bookingId, approverName) => {
    try {
      const result = await dispatch(
        approveVenueRequest({ requestId: bookingId, approverName })
      ).unwrap();
      toast.success(`Venue clearance approved for "${result.subEventName || result.eventName}"!`);
      return result;
    } catch (err) {
      toast.error(err.message || 'Approval failed');
      throw err;
    }
  };

  const handleReject = async (bookingId, reason, approverName) => {
    try {
      const result = await dispatch(
        rejectVenueRequest({ requestId: bookingId, reason, approverName })
      ).unwrap();
      toast.warning(`Venue request rejected: "${reason}"`);
      return result;
    } catch (err) {
      toast.error(err.message || 'Rejection failed');
      throw err;
    }
  };

  return {
    allBookings: venueRequests,
    bookings: venueRequests,
    stats,
    requestBooking,
    handleApprove,
    handleReject,
  };
};
