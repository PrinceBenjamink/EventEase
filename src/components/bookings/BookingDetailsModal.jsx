import React from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { StatusBadge } from '../common/StatusBadge';
import { Calendar, Clock, MapPin, Users, User, Mail, FileText, CheckCircle2, XCircle } from 'lucide-react';

export const BookingDetailsModal = ({ isOpen, onClose, booking, onApprove, onReject }) => {
  if (!booking) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Booking Request Details"
      subtitle={`Booking ID: ${booking.id}`}
      maxWidth="max-w-lg"
    >
      <div className="space-y-5 text-sm">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-lg font-bold text-brand-dark leading-snug">
              {booking.eventName}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Requested on: {booking.createdAt}
            </p>
          </div>
          <StatusBadge status={booking.status} />
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
            <span className="text-slate-400 block font-medium">Requester Info</span>
            <div className="font-bold text-brand-dark flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-brand-teal" />
              <span>{booking.requesterName}</span>
            </div>
            <div className="text-slate-500 flex items-center gap-1.5 truncate">
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              <span>{booking.requesterEmail}</span>
            </div>
            <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-brand-mint/60 text-brand-teal">
              {booking.requesterRole}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
            <span className="text-slate-400 block font-medium">Venue & Capacity</span>
            <div className="font-bold text-brand-dark flex items-center gap-1.5 truncate">
              <MapPin className="w-3.5 h-3.5 text-brand-teal" />
              <span>{booking.venueName}</span>
            </div>
            <div className="text-slate-500 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              <span>Expected: {booking.expectedAttendees} Attendees</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1 col-span-2">
            <span className="text-slate-400 block font-medium">Requested Schedule</span>
            <div className="flex items-center gap-4 text-brand-dark font-semibold">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-brand-teal" />
                <span>{booking.date}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-brand-teal" />
                <span>
                  {booking.startTime} - {booking.endTime}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Purpose */}
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
            Purpose of Reservation
          </span>
          <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed">
            {booking.purpose}
          </p>
        </div>

        {/* Requirements */}
        {booking.requirements && (
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
              Special Audio / Visual Requirements
            </span>
            <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
              {booking.requirements}
            </p>
          </div>
        )}

        {/* Outcome Info */}
        {booking.status === 'approved' && (
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs border border-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>
              Approved by <strong>{booking.approvedBy}</strong> on {booking.approvalDate}
            </span>
          </div>
        )}

        {booking.status === 'rejected' && (
          <div className="p-3 rounded-xl bg-rose-50 text-rose-800 text-xs border border-rose-200 space-y-1">
            <div className="flex items-center gap-1.5 font-bold">
              <XCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>Rejected by {booking.approvedBy} on {booking.approvalDate}</span>
            </div>
            <p className="text-[11px] text-rose-700">
              <strong>Reason:</strong> {booking.rejectionReason}
            </p>
          </div>
        )}

        {/* Action Buttons if Pending */}
        {booking.status === 'pending' && (
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                onClose();
                onReject(booking);
              }}
            >
              Reject Request
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                onClose();
                onApprove(booking);
              }}
            >
              Approve Booking
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
};
