import React from 'react';
import { Calendar, Clock, MapPin, Users, ArrowRight } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { Link } from 'react-router-dom';

export const EventCard = ({ event, viewMode = 'grid' }) => {
  const percentFilled = Math.min(
    100,
    Math.round((event.registeredCount / event.maxParticipants) * 100)
  );

  const isFull = event.registeredCount >= event.maxParticipants;
  const isPast = event.status === 'completed';

  if (viewMode === 'list') {
    return (
      <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-subtle hover:shadow-card hover:border-brand-teal/40 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <img
            src={event.banner}
            alt={event.title}
            className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-brand-teal uppercase tracking-wider bg-brand-mint/40 px-2 py-0.5 rounded">
                {event.category}
              </span>
              <StatusBadge status={event.status} />
            </div>
            <Link
              to={`/events/${event.id}`}
              className="text-base font-bold text-brand-dark hover:text-brand-teal transition-colors block mt-1 truncate"
            >
              {event.title}
            </Link>
            <div className="flex items-center gap-4 text-xs text-slate-500 mt-1 flex-wrap">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {event.date}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {event.startTime} - {event.endTime}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {event.venueName}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
          <div className="text-right min-w-[120px]">
            <div className="flex items-center justify-end gap-1 text-xs font-semibold text-brand-dark">
              <Users className="w-3.5 h-3.5 text-brand-teal" />
              <span>
                {event.registeredCount} / {event.maxParticipants}
              </span>
            </div>
            <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1 ml-auto">
              <div
                className={`h-full rounded-full ${
                  isFull ? 'bg-rose-500' : 'bg-brand-teal'
                }`}
                style={{ width: `${percentFilled}%` }}
              />
            </div>
          </div>

          <Link
            to={`/events/${event.id}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-teal text-white text-xs font-semibold hover:bg-brand-tealDark transition-colors shadow-sm"
          >
            <span>View</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  // Grid card
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-subtle hover:shadow-card hover:border-brand-teal/40 transition-all flex flex-col group">
      {/* Banner */}
      <div className="relative h-44 overflow-hidden bg-slate-100">
        <img
          src={event.banner}
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="text-[10px] font-bold text-brand-dark uppercase tracking-wider bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-md shadow-sm">
            {event.category}
          </span>
        </div>
        <div className="absolute top-3 right-3">
          <StatusBadge status={event.status} />
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-brand-teal mb-2">
            <Calendar className="w-3.5 h-3.5" />
            <span>{event.date}</span>
            <span>•</span>
            <Clock className="w-3.5 h-3.5" />
            <span>{event.startTime}</span>
          </div>

          <Link
            to={`/events/${event.id}`}
            className="text-base font-bold text-brand-dark group-hover:text-brand-teal transition-colors line-clamp-2 leading-snug"
          >
            {event.title}
          </Link>

          <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">
            {event.description}
          </p>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center text-xs text-slate-600 gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-brand-teal flex-shrink-0" />
            <span className="truncate font-medium">{event.venueName}</span>
          </div>
        </div>

        {/* Capacity & Action */}
        <div className="mt-4 pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-500 font-medium">Participants</span>
            <span className="font-bold text-brand-dark">
              {event.registeredCount} / {event.maxParticipants} ({percentFilled}%)
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-4">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isFull ? 'bg-rose-500' : 'bg-brand-teal'
              }`}
              style={{ width: `${percentFilled}%` }}
            />
          </div>

          <Link
            to={`/events/${event.id}`}
            className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-slate-50 hover:bg-brand-teal hover:text-white text-brand-dark text-xs font-bold transition-all border border-slate-200 group/btn"
          >
            <span>{isPast ? 'View Event Details' : 'View & Register'}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
};
