import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { PageHeader } from '../../components/common/PageHeader';
import { SearchBar } from '../../components/common/SearchBar';
import { FilterBar } from '../../components/common/FilterBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';
import {
  Calendar,
  Users,
  MapPin,
  Layers,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Plus,
} from 'lucide-react';

const CATEGORIES = ['All', 'Cultural Festival', 'Technical Festival', 'Sports Meet', 'Symposium'];

export const EventsList = () => {
  const [searchParams] = useSearchParams();
  const { isSuperAdmin } = useAuth();
  const { mainEvents, subEvents } = useSelector((state) => state.events);

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');

  const filteredMainEvents = mainEvents.filter((me) => {
    if (selectedCategory !== 'All' && me.category !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matches =
        me.name.toLowerCase().includes(q) ||
        me.category.toLowerCase().includes(q) ||
        me.description.toLowerCase().includes(q);
      if (!matches) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="College Festivals & Main Events"
        subtitle="Explore major collegiate celebrations at Sri Eshwar College of Engineering and register for entry & competitions"
        actions={
          isSuperAdmin && (
            <Link to="/super-admin/main-events">
              <Button variant="primary" size="md" icon={Plus}>
                Manage Main Events
              </Button>
            </Link>
          )
        }
      />

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-subtle space-y-4">
        <FilterBar
          categories={CATEGORIES}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        <div className="max-w-md">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search college main events (INFERNO, Techfest, Culturals...)"
          />
        </div>
      </div>

      {/* Main Events Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredMainEvents.map((evt) => {
          const relatedSubEvents = subEvents.filter((s) => s.parentMainEventId === evt.id);
          const percentFilled = Math.min(
            100,
            Math.round((evt.registeredCount / evt.capacity) * 100)
          );

          return (
            <div
              key={evt.id}
              className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-subtle hover:shadow-card transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-52 overflow-hidden bg-slate-900">
                  <img
                    src={evt.banner}
                    alt={evt.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90"
                  />
                  <div className="absolute top-4 left-4 flex gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-white/95 px-2.5 py-1 rounded-md text-brand-dark shadow-sm">
                      {evt.category}
                    </span>
                    <StatusBadge status={evt.status} />
                  </div>

                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <h3 className="text-xl font-extrabold leading-tight drop-shadow-md">
                      {evt.name}
                    </h3>
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {evt.description}
                  </p>

                  <div className="grid grid-cols-2 gap-3 text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-brand-teal" />
                      <span>{evt.startDate} to {evt.endDate}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-brand-teal" />
                      <span>{relatedSubEvents.length} Sub-events Included</span>
                    </div>
                    <div className="flex items-center gap-1.5 col-span-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <span className="truncate">{evt.location}</span>
                    </div>
                  </div>

                  {/* Capacity Bar */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-slate-500 font-medium">Registrations</span>
                      <span className="font-bold text-brand-dark">
                        {evt.registeredCount} / {evt.capacity} Students ({percentFilled}%)
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-teal rounded-full"
                        style={{ width: `${percentFilled}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="p-5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-semibold text-brand-teal flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-brand-peach" />
                  Free Lunch Eligible
                </span>

                <Link to={`/events/${evt.id}`}>
                  <Button variant="primary" size="sm" icon={ArrowRight}>
                    View Sub-events & Register
                  </Button>
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
