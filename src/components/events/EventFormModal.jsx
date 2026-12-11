import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { useSelector, useDispatch } from 'react-redux';
import { addEvent, updateEvent } from '../../store/slices/eventsSlice';
import { toast } from 'sonner';

const eventSchema = z.object({
  title: z.string().min(5, 'Event title must be at least 5 characters'),
  description: z.string().min(15, 'Please provide a descriptive event overview'),
  category: z.string(),
  date: z.string().min(1, 'Event date is required'),
  startTime: z.string().min(1, 'Start time is required'),
  endTime: z.string().min(1, 'End time is required'),
  venueId: z.string().min(1, 'Please select a venue'),
  registrationDeadline: z.string().min(1, 'Registration deadline is required'),
  maxParticipants: z.coerce.number().min(10, 'Capacity must be at least 10'),
  organizerName: z.string().min(3, 'Organizer name is required'),
  organizerContact: z.string().email('Please enter a valid organizer email'),
  banner: z.string().url('Must be a valid image URL'),
});

const DEFAULT_BANNERS = [
  'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=800',
  'https://images.unsplash.com/photo-1529699211952-734e80c4d42b?auto=format&fit=crop&q=80&w=800',
];

export const EventFormModal = ({ isOpen, onClose, initialData = null }) => {
  const dispatch = useDispatch();
  const venuesState = useSelector((state) => state.venues);
  const venues = venuesState?.venues || venuesState?.items || [];

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(eventSchema),
    defaultValues: initialData || {
      title: '',
      description: '',
      category: 'Technical',
      date: new Date().toISOString().split('T')[0],
      startTime: '09:00',
      endTime: '17:00',
      venueId: venues[0]?.id || 'ven_1',
      registrationDeadline: new Date().toISOString().split('T')[0],
      maxParticipants: 100,
      organizerName: 'Turing Code Club',
      organizerContact: 'club.lead@college.edu',
      banner: DEFAULT_BANNERS[0],
    },
  });

  const onSubmit = async (values) => {
    try {
      const selectedVenue = venues.find((v) => v.id === values.venueId);
      const payload = {
        ...values,
        venueName: selectedVenue ? selectedVenue.name : 'Campus Venue',
      };

      if (initialData?.id) {
        await dispatch(updateEvent({ id: initialData.id, eventData: payload })).unwrap();
        toast.success(`Event "${payload.title}" updated successfully!`);
      } else {
        await dispatch(addEvent(payload)).unwrap();
        toast.success(`Event "${payload.title}" created successfully!`);
      }
      reset();
      onClose();
    } catch (err) {
      toast.error(err.message || 'Failed to save event');
    }
  };

  const categories = [
    'Technical',
    'Cultural',
    'Workshop',
    'Sports',
    'Hackathon',
    'Seminar',
    'Guest Lecture',
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Campus Event' : 'Create New Campus Event'}
      subtitle="Publish an event for students and faculty across all departments"
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Event Title"
          placeholder="e.g. HackNova 2026: 24-Hour AI Hackathon"
          error={errors.title?.message}
          {...register('title')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Category
            </label>
            <select
              className="w-full rounded-lg text-sm bg-white border border-slate-200 text-brand-dark py-2 px-3 focus:outline-none focus:border-brand-teal"
              {...register('category')}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Venue
            </label>
            <select
              className="w-full rounded-lg text-sm bg-white border border-slate-200 text-brand-dark py-2 px-3 focus:outline-none focus:border-brand-teal"
              {...register('venueId')}
            >
              {venues.map((ven) => (
                <option key={ven.id} value={ven.id}>
                  {ven.name} (Cap: {ven.capacity})
                </option>
              ))}
            </select>
            {errors.venueId && (
              <p className="mt-1 text-xs text-rose-500">{errors.venueId.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Event Description & Agenda
          </label>
          <textarea
            rows={3}
            placeholder="Detailed description of the event, eligibility, prizes, and schedule..."
            className="w-full rounded-lg text-sm bg-white border border-slate-200 text-brand-dark p-3 focus:outline-none focus:border-brand-teal"
            {...register('description')}
          />
          {errors.description && (
            <p className="mt-1 text-xs text-rose-500">{errors.description.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Event Date"
            type="date"
            error={errors.date?.message}
            {...register('date')}
          />
          <Input
            label="Start Time"
            type="time"
            error={errors.startTime?.message}
            {...register('startTime')}
          />
          <Input
            label="End Time"
            type="time"
            error={errors.endTime?.message}
            {...register('endTime')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Registration Deadline"
            type="date"
            error={errors.registrationDeadline?.message}
            {...register('registrationDeadline')}
          />
          <Input
            label="Maximum Participants"
            type="number"
            error={errors.maxParticipants?.message}
            {...register('maxParticipants')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Organizer Club / Dept"
            placeholder="e.g. IEEE Student Branch"
            error={errors.organizerName?.message}
            {...register('organizerName')}
          />
          <Input
            label="Organizer Contact Email"
            type="email"
            placeholder="lead@college.edu"
            error={errors.organizerContact?.message}
            {...register('organizerContact')}
          />
        </div>

        <div>
          <Input
            label="Banner Image URL"
            placeholder="https://images.unsplash.com/..."
            error={errors.banner?.message}
            {...register('banner')}
          />
          <div className="mt-2 flex items-center gap-2">
            <span className="text-[11px] text-slate-400">Presets:</span>
            {DEFAULT_BANNERS.map((url, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setValue('banner', url)}
                className="text-[11px] font-semibold text-brand-teal hover:underline"
              >
                Preset {i + 1}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <Button variant="outline" size="sm" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            type="submit"
            isLoading={isSubmitting}
          >
            {initialData ? 'Save Changes' : 'Publish Event'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
