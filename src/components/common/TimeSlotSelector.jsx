import React from 'react';
import { Clock, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';

export const TimeSlotSelector = ({
  slots = [],
  selectedSlot,
  onSelectSlot,
  disabled = false,
}) => {
  return (
    <div className="space-y-4">
      {/* Legend */}
      <div className="flex items-center gap-4 text-xs font-medium text-slate-600 flex-wrap bg-slate-50 p-2.5 rounded-lg border border-slate-200/60">
        <span className="text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
          Slot Legend:
        </span>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-emerald-100" />
          <span>Available</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-rose-100" />
          <span>Booked</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 ring-2 ring-amber-100" />
          <span>Pending Request</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600 ring-2 ring-blue-100" />
          <span>Selected</span>
        </div>
      </div>

      {/* Grid of Slots */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {slots.map((slot) => {
          const isSelected =
            selectedSlot &&
            selectedSlot.startTime === slot.startTime &&
            selectedSlot.endTime === slot.endTime;

          const isBooked = slot.status === 'booked';
          const isPending = slot.status === 'pending';
          const isAvailable = slot.status === 'available';

          let stateClasses = 'border-slate-200 bg-white hover:border-slate-300';
          let statusText = 'Available';
          let statusIcon = <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />;

          if (isSelected) {
            stateClasses =
              'border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/30 text-blue-900 shadow-sm';
            statusText = 'Selected Slot';
            statusIcon = <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />;
          } else if (isBooked) {
            stateClasses =
              'border-rose-200 bg-rose-50/60 text-rose-900 cursor-not-allowed opacity-90';
            statusText = slot.booking ? `Booked: ${slot.booking.eventName}` : 'Booked';
            statusIcon = <XCircle className="w-3.5 h-3.5 text-rose-500" />;
          } else if (isPending) {
            stateClasses =
              'border-amber-200 bg-amber-50/60 text-amber-900 hover:border-amber-300';
            statusText = slot.booking ? `Pending: ${slot.booking.eventName}` : 'Pending Request';
            statusIcon = <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />;
          } else {
            stateClasses =
              'border-emerald-200 bg-emerald-50/40 text-emerald-950 hover:bg-emerald-50 hover:border-emerald-300 cursor-pointer';
          }

          return (
            <button
              key={slot.id}
              type="button"
              disabled={disabled || isBooked}
              onClick={() => onSelectSlot && onSelectSlot(slot)}
              className={`p-3.5 rounded-xl border text-left transition-all duration-150 flex flex-col justify-between ${stateClasses}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <Clock className="w-3.5 h-3.5 opacity-70" />
                  <span>{slot.label}</span>
                </div>
                {statusIcon}
              </div>

              <div className="mt-2.5 pt-2 border-t border-black/5 flex items-center justify-between text-[11px]">
                <span className="font-medium truncate max-w-[180px]">{statusText}</span>
                {isAvailable && !isSelected && (
                  <span className="text-emerald-700 font-semibold">Select</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
