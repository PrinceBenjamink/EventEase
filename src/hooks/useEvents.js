import { useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  fetchEvents,
  setSearchQuery,
  setSelectedCategory,
  setSelectedStatus,
  setSortBy,
  deleteEvent
} from '../store/slices/eventsSlice';
import { useDebounce } from './useDebounce';
import { toast } from 'sonner';

export const useEvents = () => {
  const dispatch = useDispatch();
  const { items, loading, error, searchQuery, selectedCategory, selectedStatus, sortBy } =
    useSelector((state) => state.events);

  const debouncedSearch = useDebounce(searchQuery, 250);

  useEffect(() => {
    if (items.length === 0) {
      dispatch(fetchEvents());
    }
  }, [dispatch, items.length]);

  const filteredEvents = useMemo(() => {
    return items.filter((event) => {
      // Category filter
      if (selectedCategory !== 'All' && event.category !== selectedCategory) {
        return false;
      }
      // Status filter
      if (selectedStatus !== 'All' && event.status !== selectedStatus) {
        return false;
      }
      // Search filter (title, organizer, venue, category)
      if (debouncedSearch.trim()) {
        const query = debouncedSearch.toLowerCase();
        const matches =
          event.title.toLowerCase().includes(query) ||
          event.organizerName.toLowerCase().includes(query) ||
          event.venueName.toLowerCase().includes(query) ||
          event.category.toLowerCase().includes(query);
        if (!matches) return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'date_asc') return new Date(a.date) - new Date(b.date);
      if (sortBy === 'date_desc') return new Date(b.date) - new Date(a.date);
      if (sortBy === 'popularity') return b.registeredCount - a.registeredCount;
      if (sortBy === 'capacity') return b.maxParticipants - a.maxParticipants;
      return 0;
    });
  }, [items, selectedCategory, selectedStatus, debouncedSearch, sortBy]);

  const removeEvent = async (id, title) => {
    try {
      await dispatch(deleteEvent(id)).unwrap();
      toast.success(`Event "${title}" deleted.`);
    } catch (err) {
      toast.error('Failed to delete event');
    }
  };

  return {
    events: filteredEvents,
    allItems: items,
    loading,
    error,
    searchQuery,
    selectedCategory,
    selectedStatus,
    sortBy,
    setSearchQuery: (query) => dispatch(setSearchQuery(query)),
    setSelectedCategory: (cat) => dispatch(setSelectedCategory(cat)),
    setSelectedStatus: (stat) => dispatch(setSelectedStatus(stat)),
    setSortBy: (sort) => dispatch(setSortBy(sort)),
    removeEvent,
    refreshEvents: () => dispatch(fetchEvents()),
  };
};
