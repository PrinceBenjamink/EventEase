import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { AlertCircle } from 'lucide-react';

export const RejectionModal = ({
  isOpen,
  onClose,
  booking,
  onConfirmReject,
}) => {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!booking) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError('Please provide a specific rejection reason for the requester.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onConfirmReject(booking.id, reason.trim());
      setReason('');
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const sampleReasons = [
    'Time slot overlaps with a prior confirmed institutional event.',
    'Expected attendees exceed venue safe capacity guidelines.',
    'Venue undergoing scheduled audio-visual maintenance.',
    'Incomplete authorization letter from club faculty advisor.',
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Reject Venue Reservation"
      subtitle={`Explain reason for denying booking request for "${booking.eventName}"`}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 space-y-1">
          <div>
            <strong>Requester:</strong> {booking.requesterName} ({booking.requesterEmail})
          </div>
          <div>
            <strong>Venue:</strong> {booking.venueName}
          </div>
          <div>
            <strong>Date & Time:</strong> {booking.date} ({booking.startTime} - {booking.endTime})
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Rejection Reason (Required)
          </label>
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError('');
            }}
            placeholder="State why this booking cannot be approved..."
            className="w-full rounded-xl text-sm bg-white border border-slate-200 text-brand-dark p-3 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500"
          />
          {error && <p className="mt-1 text-xs text-rose-500">{error}</p>}
        </div>

        <div>
          <span className="text-[11px] font-bold text-slate-400 block mb-1">
            Quick Preset Reasons:
          </span>
          <div className="space-y-1">
            {sampleReasons.map((text, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setReason(text);
                  setError('');
                }}
                className="w-full text-left text-[11px] text-slate-600 hover:text-brand-teal hover:bg-slate-50 p-1.5 rounded transition-colors"
              >
                • {text}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <Button variant="outline" size="sm" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            type="submit"
            isLoading={isSubmitting}
          >
            Confirm Rejection
          </Button>
        </div>
      </form>
    </Modal>
  );
};
