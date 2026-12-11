import React from 'react';
import { Users, MapPin, CheckCircle, Calendar, ArrowRight } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { Button } from '../common/Button';

export const VenueCard = ({ venue, onBookNow, onCheckAvailability }) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-subtle hover:shadow-card hover:border-brand-teal/40 transition-all flex flex-col group">
      {/* Venue Photo */}
      <div className="relative h-48 overflow-hidden bg-slate-100">
        <img
          src={venue.image}
          alt={venue.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3">
          <span className="text-[10px] font-bold text-brand-dark uppercase tracking-wider bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-md shadow-sm">
            {venue.type}
          </span>
        </div>
        <div className="absolute top-3 right-3">
          <StatusBadge status={venue.status} />
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-brand-teal font-semibold mb-1">
            <Users className="w-3.5 h-3.5" />
            <span>Capacity: {venue.capacity} Seats</span>
          </div>

          <h3 className="text-base font-bold text-brand-dark leading-snug">
            {venue.name}
          </h3>

          <p className="text-xs text-slate-500 mt-1.5 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span className="truncate">{venue.building}</span>
          </p>

          <p className="text-xs text-slate-600 mt-3 line-clamp-2 leading-relaxed">
            {venue.description}
          </p>

          {/* Facilities pills */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {venue.facilities.slice(0, 3).map((facility, i) => (
              <span
                key={i}
                className="text-[10px] font-medium bg-slate-50 text-slate-600 px-2 py-0.5 rounded border border-slate-200"
              >
                {facility}
              </span>
            ))}
            {venue.facilities.length > 3 && (
              <span className="text-[10px] text-slate-400 self-center">
                +{venue.facilities.length - 3} more
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-5 pt-3 border-t border-slate-100 flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            icon={Calendar}
            onClick={() => onCheckAvailability(venue)}
            className="flex-1"
          >
            Check Slots
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => onBookNow(venue)}
            className="flex-1"
          >
            Book Venue
          </Button>
        </div>
      </div>
    </div>
  );
};
