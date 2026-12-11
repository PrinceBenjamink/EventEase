import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';
import { createMainEvent, updateMainEvent, deleteMainEvent } from '../../store/slices/eventsSlice';
import { getUsers, saveUsers } from '../../utils/storage';
import {
  Calendar,
  Users,
  Plus,
  MapPin,
  Clock,
  Layers,
  Edit,
  Trash2,
  UserCheck,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';

export const MainEventsManagement = () => {
  const dispatch = useDispatch();
  const { mainEvents, subEvents } = useSelector((state) => state.events);
  const allUsers = getUsers();
  const eventManagers = allUsers.filter((u) => u.role === 'event_manager' && u.status === 'approved');

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [assigningEvent, setAssigningEvent] = useState(null);
  const [selectedManagerId, setSelectedManagerId] = useState(eventManagers[0]?.id || '');

  // Main Event Form state
  const [formData, setFormData] = useState({
    name: '',
    category: 'Cultural Festival',
    description: '',
    banner: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=1200',
    startDate: '2027-02-18',
    endDate: '2027-02-20',
    registrationDeadline: '2027-02-15',
    location: 'Sri Eshwar College Campus',
    capacity: 2500,
    rules: 'College ID card mandatory for gate entry & lunch counter.',
    contactEmail: 'events@sece.ac.in',
    status: 'published',
  });

  const handleOpenCreate = () => {
    setEditingEvent(null);
    setFormData({
      name: '',
      category: 'Cultural Festival',
      description: '',
      banner: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=1200',
      startDate: '2027-02-18',
      endDate: '2027-02-20',
      registrationDeadline: '2027-02-15',
      location: 'Sri Eshwar College Campus',
      capacity: 2500,
      rules: 'College ID card mandatory for gate entry & lunch counter.',
      contactEmail: 'events@sece.ac.in',
      status: 'published',
    });
    setIsCreateModalOpen(true);
  };

  const handleOpenEdit = (evt) => {
    setEditingEvent(evt);
    setFormData({ ...evt });
    setIsCreateModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingEvent) {
        await dispatch(updateMainEvent({ id: editingEvent.id, data: formData })).unwrap();
        toast.success(`Main Event "${formData.name}" updated!`);
      } else {
        await dispatch(createMainEvent(formData)).unwrap();
        toast.success(`Main Event "${formData.name}" created and published!`);
      }
      setIsCreateModalOpen(false);
    } catch (err) {
      toast.error('Failed to save Main Event');
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Delete Main Event "${name}" and unbind all sub-events?`)) {
      await dispatch(deleteMainEvent(id)).unwrap();
      toast.success('Main Event deleted.');
    }
  };

  // Assign Event Manager to Main Event
  const handleAssignManager = () => {
    if (!assigningEvent || !selectedManagerId) return;
    const users = getUsers();
    const mgr = users.find((u) => u.id === selectedManagerId);
    if (!mgr) return;

    if (!mgr.assignedMainEventIds.includes(assigningEvent.id)) {
      mgr.assignedMainEventIds.push(assigningEvent.id);
      saveUsers(users);
      toast.success(`Assigned ${mgr.name} to ${assigningEvent.name}!`);
    } else {
      toast.info(`${mgr.name} is already assigned to this Main Event.`);
    }

    // Also update mainEvent.assignedManagerIds
    const updatedIds = Array.from(new Set([...(assigningEvent.assignedManagerIds || []), selectedManagerId]));
    dispatch(updateMainEvent({ id: assigningEvent.id, data: { assignedManagerIds: updatedIds } }));
    setAssigningEvent(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="College Main Event Management"
        subtitle="Super Admin controls collegiate fests, culturals, symposiums, and assigns approved Event Managers"
        actions={
          <Button variant="primary" size="md" icon={Plus} onClick={handleOpenCreate}>
            Create New Main Event
          </Button>
        }
      />

      {/* Main Events Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {mainEvents.map((evt) => {
          const relatedSubEvents = subEvents.filter((s) => s.parentMainEventId === evt.id);
          const assignedManagers = eventManagers.filter((m) =>
            evt.assignedManagerIds?.includes(m.id) || m.assignedMainEventIds?.includes(evt.id)
          );

          return (
            <div
              key={evt.id}
              className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-subtle hover:shadow-card transition-all flex flex-col justify-between"
            >
              <div>
                {/* Banner */}
                <div className="relative h-44 overflow-hidden bg-slate-900">
                  <img
                    src={evt.banner}
                    alt={evt.name}
                    className="w-full h-full object-cover opacity-85"
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-white/95 px-2.5 py-1 rounded-md text-brand-dark shadow-sm">
                      {evt.category}
                    </span>
                    <StatusBadge status={evt.status} />
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <h3 className="text-lg font-extrabold leading-snug drop-shadow-md">
                      {evt.name}
                    </h3>
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {evt.description}
                  </p>

                  <div className="grid grid-cols-2 gap-3 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-brand-teal" />
                      <span>{evt.startDate} to {evt.endDate}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-brand-teal" />
                      <span>{evt.registeredCount} / {evt.capacity} Registered</span>
                    </div>
                    <div className="flex items-center gap-1.5 col-span-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <span className="truncate">{evt.location}</span>
                    </div>
                  </div>

                  {/* Sub-events count & Assigned Managers */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="font-semibold text-brand-dark flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5 text-brand-teal" />
                      {relatedSubEvents.length} Sub-events Configured
                    </span>
                    <button
                      onClick={() => setAssigningEvent(evt)}
                      className="text-xs text-brand-teal font-bold hover:underline flex items-center gap-1"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      Assign Manager
                    </button>
                  </div>

                  {/* Assigned managers list pills */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="text-[10px] text-slate-400 font-semibold self-center">
                      Assigned Leads:
                    </span>
                    {assignedManagers.length === 0 ? (
                      <span className="text-[11px] text-amber-700 font-medium">None assigned yet</span>
                    ) : (
                      assignedManagers.map((m) => (
                        <span
                          key={m.id}
                          className="text-[10px] font-semibold bg-brand-mint/50 text-brand-teal px-2 py-0.5 rounded-full border border-brand-mintSoft"
                        >
                          {m.name.split(' ')[0]} {m.name.split(' ')[1] || ''}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="p-4 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  icon={Edit}
                  onClick={() => handleOpenEdit(evt)}
                >
                  Edit Event
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  icon={Trash2}
                  onClick={() => handleDelete(evt.id, evt.name)}
                >
                  Delete
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create / Edit Main Event Modal */}
      {isCreateModalOpen && (
        <Modal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title={editingEvent ? 'Edit College Main Event' : 'Create New College Main Event'}
          subtitle="Top-level collegiate fest (e.g. INFERNO Culturals, Techfest Symposium)"
          maxWidth="max-w-2xl"
        >
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <Input
              label="Main Event Title"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. INFERNO 2027 – Annual College Culturals"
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
                  <option value="Cultural Festival">Cultural Festival</option>
                  <option value="Technical Festival">Technical Festival</option>
                  <option value="Sports Meet">Sports Meet</option>
                  <option value="Symposium">National Symposium</option>
                  <option value="Department Festival">Department Festival</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Event Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full rounded-lg text-sm bg-white border border-slate-200 text-brand-dark py-2 px-3 focus:outline-none focus:border-brand-teal"
                >
                  <option value="published">Published (Open for Registration)</option>
                  <option value="draft">Draft (Private)</option>
                  <option value="registration_closed">Registration Closed</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Description & Fest Overview
              </label>
              <textarea
                rows={2}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Comprehensive description of the college festival..."
                className="w-full rounded-lg text-sm bg-white border border-slate-200 text-brand-dark p-2.5 focus:outline-none focus:border-brand-teal"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                label="Start Date"
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              />
              <Input
                label="End Date"
                type="date"
                required
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              />
              <Input
                label="Registration Deadline"
                type="date"
                required
                value={formData.registrationDeadline}
                onChange={(e) => setFormData({ ...formData, registrationDeadline: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Max Student Capacity"
                type="number"
                required
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: Number(e.target.value) })}
              />
              <Input
                label="College Location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              />
            </div>

            <Input
              label="Banner Image URL"
              value={formData.banner}
              onChange={(e) => setFormData({ ...formData, banner: e.target.value })}
            />

            <div className="mt-5 flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button variant="outline" size="sm" type="button" onClick={() => setIsCreateModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit">
                {editingEvent ? 'Save Changes' : 'Publish Main Event'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Assign Event Manager Modal */}
      {assigningEvent && (
        <Modal
          isOpen={!!assigningEvent}
          onClose={() => setAssigningEvent(null)}
          title="Assign Event Manager"
          subtitle={`Assign an approved faculty coordinator to manage sub-events for "${assigningEvent.name}"`}
          maxWidth="max-w-md"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Select Approved Event Manager
              </label>
              <select
                value={selectedManagerId}
                onChange={(e) => setSelectedManagerId(e.target.value)}
                className="w-full rounded-lg text-sm bg-white border border-slate-200 text-brand-dark py-2 px-3 focus:outline-none focus:border-brand-teal"
              >
                {eventManagers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.department})
                  </option>
                ))}
              </select>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
              <p>
                Once assigned, this Event Manager can create and manage sub-events, request campus venues, and take attendance for this festival.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button variant="outline" size="sm" onClick={() => setAssigningEvent(null)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handleAssignManager}>
                Confirm Assignment
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
