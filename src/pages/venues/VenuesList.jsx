import React, { useState, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { VenueCard } from '../../components/venues/VenueCard';
import { BookingFormModal } from '../../components/bookings/BookingFormModal';
import { PageHeader } from '../../components/common/PageHeader';
import { SearchBar } from '../../components/common/SearchBar';
import { FilterBar } from '../../components/common/FilterBar';
import { EmptyState } from '../../components/common/EmptyState';
import { Button } from '../../components/common/Button';
import { Calendar, Plus } from 'lucide-react';

const VENUE_TYPES = [
  'All',
  'Auditorium',
  'Seminar Hall',
  'Conference Room',
  'Classrooms',
  'Computer Labs',
];

export const VenuesList = () => {
  const navigate = useNavigate();
  const venuesState = useSelector((state) => state.venues);
  const venues = venuesState?.venues || venuesState?.items || [];

  const [selectedType, setSelectedType] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVenueForBooking, setSelectedVenueForBooking] = useState(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  const filteredVenues = useMemo(() => {
    return (venues || []).filter((venue) => {
      if (selectedType !== 'All' && venue.type !== selectedType) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          venue.name.toLowerCase().includes(q) ||
          venue.building.toLowerCase().includes(q) ||
          venue.facilities?.some((f) => f.toLowerCase().includes(q));
        if (!matches) return false;
      }
      return true;
    });
  }, [venues, selectedType, searchQuery]);

  const handleBookNow = (venue) => {
    setSelectedVenueForBooking(venue);
    setIsBookingModalOpen(true);
  };

  const handleCheckAvailability = (venue) => {
    navigate('/venues/calendar');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Campus Venues & Facilities"
        subtitle="Explore high-capacity auditoriums, seminar halls, smart classrooms, and computing labs"
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="md"
              icon={Calendar}
              onClick={() => navigate('/venues/calendar')}
            >
              Availability Calendar
            </Button>
            <Button
              variant="primary"
              size="md"
              icon={Plus}
              onClick={() => {
                setSelectedVenueForBooking(venues[0]);
                setIsBookingModalOpen(true);
              }}
            >
              Request Booking
            </Button>
          </div>
        }
      />

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-subtle space-y-4">
        <FilterBar
          categories={VENUE_TYPES}
          selectedCategory={selectedType}
          onSelectCategory={setSelectedType}
        />

        <div className="max-w-md">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search venue by name, building, or facilities (AC, Projector...)"
          />
        </div>
      </div>

      {/* Venues Grid */}
      {filteredVenues.length === 0 ? (
        <EmptyState
          title="No venues found"
          description="Try broadening your category filter or search keywords."
          actionLabel="Reset Filters"
          onAction={() => {
            setSelectedType('All');
            setSearchQuery('');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVenues.map((venue) => (
            <VenueCard
              key={venue.id}
              venue={venue}
              onBookNow={handleBookNow}
              onCheckAvailability={handleCheckAvailability}
            />
          ))}
        </div>
      )}

      {/* Booking Modal */}
      {isBookingModalOpen && (
        <BookingFormModal
          isOpen={isBookingModalOpen}
          onClose={() => setIsBookingModalOpen(false)}
          initialVenue={selectedVenueForBooking}
        />
      )}
    </div>
  );
};
