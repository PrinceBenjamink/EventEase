import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useAuth } from '../../hooks/useAuth';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { Button } from '../../components/common/Button';
import { BookingFormModal } from '../../components/bookings/BookingFormModal';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Plus,
  CheckCircle2,
  XCircle,
  Clock3,
} from 'lucide-react';

export const MyBookings = () => {
  const { user } = useAuth();
  const { venueRequests } = useSelector((state) => state.venues);

  const [filter, setFilter] = useState('all');
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  // Filter requests submitted by current user (or show all if super_admin)
  const userBookings = venueRequests.filter(
    (b) => user?.role === 'super_admin' || b.managerId === user?.id || b.requesterId === user?.id
  );

  const filtered = userBookings.filter((b) => {
    if (filter === 'all') return true;
    return b.status === filter;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Campus Venue Clearance Requests"
        subtitle="Track the approval status of requested auditoriums, seminar halls, and laboratories for your sub-events"
        actions={
          <Button
            variant="primary"
            size="md"
            icon={Plus}
            onClick={() => setIsBookingModalOpen(true)}
          >
            New Venue Clearance Request
          </Button>
        }
      />

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        {[
          { key: 'all', label: `All Requests (${userBookings.length})` },
          {
            key: 'pending',
            label: `Pending Approval (${userBookings.filter((b) => b.status === 'pending').length})`,
          },
          {
            key: 'approved',
            label: `Approved (${userBookings.filter((b) => b.status === 'approved').length})`,
          },
          {
            key: 'rejected',
            label: `Rejected (${userBookings.filter((b) => b.status === 'rejected').length})`,
          },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              filter === tab.key
                ? 'bg-brand-teal text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No venue clearance requests"
          description="You don't have any venue booking requests in this tab."
          actionLabel="Request Venue Clearance"
          onAction={() => setIsBookingModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((b) => (
            <div
              key={b.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-subtle hover:shadow-card transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">
                      ID: {b.id}
                    </span>
                    <h3 className="text-base font-bold text-brand-dark mt-0.5 leading-snug">
                      {b.subEventName || b.eventName}
                    </h3>
                  </div>
                  <StatusBadge status={b.status} />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-brand-teal" />
                    <span>{b.date}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-brand-teal" />
                    <span>
                      {b.startTime} - {b.endTime}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 col-span-2">
                    <MapPin className="w-3.5 h-3.5 text-brand-teal flex-shrink-0" />
                    <span className="truncate">{b.venueName}</span>
                  </div>
                  <div className="flex items-center gap-1.5 col-span-2">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    <span>Expected Participants: {b.expectedParticipants || b.expectedAttendees}</span>
                  </div>
                </div>

                <div className="mt-3 text-xs text-slate-600">
                  <span className="font-semibold text-brand-dark block text-[11px] uppercase tracking-wide">
                    Purpose / Setup
                  </span>
                  <p className="mt-0.5 text-slate-500 line-clamp-2">{b.purpose}</p>
                </div>

                {b.requirements && (
                  <div className="mt-2 text-xs text-slate-500">
                    <strong className="text-brand-dark">Special Audio/Visual Needs:</strong> {b.requirements}
                  </div>
                )}
              </div>

              {/* Status Outcome Banner */}
              <div className="mt-4 pt-3 border-t border-slate-100">
                {b.status === 'approved' && (
                  <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 p-2.5 rounded-lg border border-emerald-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>
                      Cleared by <strong>{b.approvedBy}</strong> on {b.approvalDate}
                    </span>
                  </div>
                )}

                {b.status === 'pending' && (
                  <div className="flex items-center gap-2 text-xs text-amber-800 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
                    <Clock3 className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <span>Awaiting Super Admin clearance</span>
                  </div>
                )}

                {b.status === 'rejected' && (
                  <div className="text-xs text-rose-800 bg-rose-50 p-2.5 rounded-lg border border-rose-200 space-y-1">
                    <div className="flex items-center gap-1.5 font-bold">
                      <XCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                      <span>Request Rejected</span>
                    </div>
                    <p className="text-[11px] text-rose-700">
                      <strong>Reason:</strong> {b.rejectionReason}
                    </p>
                    <button
                      onClick={() => setIsBookingModalOpen(true)}
                      className="text-[11px] font-bold text-rose-800 underline mt-1 block"
                    >
                      Request an Alternate Venue →
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Booking Form Modal */}
      {isBookingModalOpen && (
        <BookingFormModal
          isOpen={isBookingModalOpen}
          onClose={() => setIsBookingModalOpen(false)}
        />
      )}
    </div>
  );
};
