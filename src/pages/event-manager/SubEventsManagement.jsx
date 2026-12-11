import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useAuth } from '../../hooks/useAuth';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';
import { BookingFormModal } from '../../components/bookings/BookingFormModal';
import { createSubEvent, updateSubEvent, deleteSubEvent } from '../../store/slices/eventsSlice';
import {
  Layers,
  Calendar,
  Clock,
  MapPin,
  Users,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Building,
  Edit,
  Trash2,
  QrCode,
} from 'lucide-react';
import { toast } from 'sonner';

export const SubEventsManagement = () => {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const { mainEvents, subEvents } = useSelector((state) => state.events);
  const { venues } = useSelector((state) => state.venues);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubEvent, setEditingSubEvent] = useState(null);
  const [venueReqSubEvent, setVenueReqSubEvent] = useState(null);

  // Filter main events assigned to this manager (or all if super admin)
  const assignedMainEvents = mainEvents.filter(
    (me) =>
      user?.role === 'super_admin' ||
      user?.assignedMainEventIds?.includes(me.id) ||
      me.assignedManagerIds?.includes(user?.id)
  );

  // Sub-events under assigned main events
  const managerSubEvents = subEvents.filter(
    (se) =>
      user?.role === 'super_admin' ||
      se.assignedManagerId === user?.id ||
      assignedMainEvents.some((me) => me.id === se.parentMainEventId)
  );

  const [formData, setFormData] = useState({
    name: '',
    parentMainEventId: assignedMainEvents[0]?.id || '',
    category: 'Dance Competition',
    description: '',
    banner: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&q=80&w=800',
    eventDate: '2027-02-18',
    startTime: '10:00',
    endTime: '13:30',
    venueId: venues[0]?.id || 'ven_auditorium',
    venueName: venues[0]?.name || 'Main Auditorium',
    participationType: 'team',
    teamSize: '6 to 12 Members',
    maxParticipants: 100,
    registrationDeadline: '2027-02-14',
    rules: 'Time limit 6 mins. Original tracks to be submitted 2 hrs prior.',
  });

  const handleOpenCreate = () => {
    if (assignedMainEvents.length === 0) {
      toast.error('You are not currently assigned to any Main Event. Contact Super Admin for assignment.');
      return;
    }
    setEditingSubEvent(null);
    setFormData({
      name: '',
      parentMainEventId: assignedMainEvents[0].id,
      category: 'Dance Competition',
      description: '',
      banner: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&q=80&w=800',
      eventDate: assignedMainEvents[0].startDate || '2027-02-18',
      startTime: '10:00',
      endTime: '13:00',
      venueId: venues[0]?.id || 'ven_auditorium',
      venueName: venues[0]?.name || 'Main Auditorium',
      participationType: 'team',
      teamSize: '6 to 12 Members',
      maxParticipants: 100,
      registrationDeadline: '2027-02-14',
      rules: 'Standard competition rules apply.',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (sub) => {
    setEditingSubEvent(sub);
    setFormData({ ...sub });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const parentEvent = mainEvents.find((m) => m.id === formData.parentMainEventId);
      const selectedVenue = venues.find((v) => v.id === formData.venueId);

      const payload = {
        ...formData,
        parentMainEventName: parentEvent ? parentEvent.name : 'College Main Event',
        venueName: selectedVenue ? selectedVenue.name : 'Campus Venue',
        assignedManagerId: user?.id,
        assignedManagerName: user?.name,
      };

      if (editingSubEvent) {
        await dispatch(updateSubEvent({ id: editingSubEvent.id, data: payload })).unwrap();
        toast.success(`Sub-event "${payload.name}" updated!`);
      } else {
        await dispatch(createSubEvent(payload)).unwrap();
        toast.success(`Sub-event "${payload.name}" created! Venue clearance request submitted to Super Admin.`);
      }
      setIsModalOpen(false);
    } catch (err) {
      toast.error('Failed to save sub-event');
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Delete sub-event "${name}"?`)) {
      await dispatch(deleteSubEvent(id)).unwrap();
      toast.success('Sub-event deleted.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sub-Event Management"
        subtitle="Create and organize individual competitions, contests, and sessions under your assigned Main Events"
        actions={
          <Button variant="primary" size="md" icon={Plus} onClick={handleOpenCreate}>
            Create Sub-event
          </Button>
        }
      />

      {/* Notice about Venue clearance rule */}
      <div className="p-4 rounded-2xl bg-brand-mint/30 border border-brand-mintSoft flex items-center justify-between text-xs text-brand-dark">
        <div className="flex items-center gap-2.5">
          <Building className="w-5 h-5 text-brand-teal flex-shrink-0" />
          <span>
            <strong>Important Rule:</strong> A sub-event cannot be published until its venue request is approved by the Super Admin. If rejected, you can request an alternate venue.
          </span>
        </div>
      </div>

      {/* Sub-events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {managerSubEvents.map((sub) => {
          const isVenueApproved = sub.venueStatus === 'venue_approved';
          const isVenueRejected = sub.venueStatus === 'venue_rejected';

          return (
            <div
              key={sub.id}
              className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-subtle hover:shadow-card transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative h-40 overflow-hidden bg-slate-900">
                  <img src={sub.banner} alt={sub.name} className="w-full h-full object-cover opacity-90" />
                  <div className="absolute top-3 left-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-white/95 px-2 py-0.5 rounded text-brand-dark shadow-sm">
                      {sub.category}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3">
                    <StatusBadge status={sub.status} />
                  </div>
                </div>

                <div className="p-4 space-y-3">
                  <span className="text-[10px] font-bold text-brand-teal uppercase tracking-wider block">
                    Under: {sub.parentMainEventName}
                  </span>

                  <h4 className="font-bold text-sm text-brand-dark leading-snug line-clamp-2">
                    {sub.name}
                  </h4>

                  <div className="space-y-1 text-xs text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-brand-teal" />
                      <span>{sub.eventDate} ({sub.startTime} - {sub.endTime})</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-brand-teal flex-shrink-0" />
                      <span className="truncate">{sub.venueName || 'Venue Pending'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-brand-teal" />
                      <span>
                        {sub.registeredCount} / {sub.maxParticipants} Registered ({sub.participationType})
                      </span>
                    </div>
                  </div>

                  {/* Venue Status Indicator */}
                  <div>
                    {isVenueApproved ? (
                      <div className="p-2 rounded-lg bg-emerald-50 text-emerald-800 text-[11px] font-semibold flex items-center gap-1.5 border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Venue Approved & Locked</span>
                      </div>
                    ) : isVenueRejected ? (
                      <div className="p-2 rounded-lg bg-rose-50 text-rose-800 text-[11px] space-y-1 border border-rose-200">
                        <div className="flex items-center gap-1.5 font-bold">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                          <span>Venue Rejected</span>
                        </div>
                        <button
                          onClick={() => setVenueReqSubEvent(sub)}
                          className="text-[11px] font-bold text-rose-700 underline block"
                        >
                          Request Alternate Venue →
                        </button>
                      </div>
                    ) : (
                      <div className="p-2 rounded-lg bg-amber-50 text-amber-800 text-[11px] font-semibold flex items-center gap-1.5 border border-amber-200">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        <span>Venue Request Pending Approval</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  icon={Edit}
                  onClick={() => handleOpenEdit(sub)}
                >
                  Edit
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  icon={Trash2}
                  onClick={() => handleDelete(sub.id, sub.name)}
                >
                  Delete
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create / Edit Sub-event Modal */}
      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={editingSubEvent ? 'Edit Sub-event' : 'Create New Sub-event'}
          subtitle="Define competition rules, maximum participant limits, and select preferred venue"
          maxWidth="max-w-2xl"
        >
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Parent Main Event
              </label>
              <select
                value={formData.parentMainEventId}
                onChange={(e) => setFormData({ ...formData, parentMainEventId: e.target.value })}
                className="w-full rounded-lg text-sm bg-white border border-slate-200 text-brand-dark py-2 px-3 focus:outline-none focus:border-brand-teal"
              >
                {assignedMainEvents.map((me) => (
                  <option key={me.id} value={me.id}>
                    {me.name}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Sub-Event Title"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Step Up – Choreonite Dance Battle"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Category
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full rounded-lg text-sm bg-white border border-slate-200 text-brand-dark py-2 px-3 focus:outline-none focus:border-brand-teal"
                >
                  <option value="Dance Competition">Dance Competition</option>
                  <option value="Singing Competition">Singing Competition</option>
                  <option value="Photography">Photography</option>
                  <option value="Short Film">Short Film</option>
                  <option value="Fashion Show">Fashion Show</option>
                  <option value="Battle of Bands">Battle of Bands</option>
                  <option value="Treasure Hunt">Treasure Hunt</option>
                  <option value="Technical Quiz">Technical Quiz</option>
                  <option value="Hackathon">Hackathon</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Preferred Venue (Subject to Clearance)
                </label>
                <select
                  value={formData.venueId}
                  onChange={(e) => setFormData({ ...formData, venueId: e.target.value })}
                  className="w-full rounded-lg text-sm bg-white border border-slate-200 text-brand-dark py-2 px-3 focus:outline-none focus:border-brand-teal"
                >
                  {venues.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.type} • Cap: {v.capacity})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                label="Event Date"
                type="date"
                required
                value={formData.eventDate}
                onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
              />
              <Input
                label="Start Time"
                type="time"
                required
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
              />
              <Input
                label="End Time"
                type="time"
                required
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Participation
                </label>
                <select
                  value={formData.participationType}
                  onChange={(e) => setFormData({ ...formData, participationType: e.target.value })}
                  className="w-full rounded-lg text-sm bg-white border border-slate-200 text-brand-dark py-2 px-3 focus:outline-none focus:border-brand-teal"
                >
                  <option value="team">Team Entry</option>
                  <option value="individual">Individual Entry</option>
                </select>
              </div>

              <Input
                label="Team Size"
                value={formData.teamSize}
                onChange={(e) => setFormData({ ...formData, teamSize: e.target.value })}
                placeholder="e.g. 4 to 8 Members"
              />

              <Input
                label="Max Participants"
                type="number"
                required
                value={formData.maxParticipants}
                onChange={(e) => setFormData({ ...formData, maxParticipants: Number(e.target.value) })}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Participation Rules & Guidelines
              </label>
              <textarea
                rows={2}
                value={formData.rules}
                onChange={(e) => setFormData({ ...formData, rules: e.target.value })}
                className="w-full rounded-lg text-sm bg-white border border-slate-200 text-brand-dark p-2.5 focus:outline-none focus:border-brand-teal"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button variant="outline" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit">
                {editingSubEvent ? 'Update Sub-event' : 'Save & Request Venue Clearance'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Re-request Venue modal if rejected */}
      {venueReqSubEvent && (
        <BookingFormModal
          isOpen={!!venueReqSubEvent}
          onClose={() => setVenueReqSubEvent(null)}
          initialVenue={venues[0]}
          initialDate={venueReqSubEvent.eventDate}
        />
      )}
    </div>
  );
};
