import apiClient, { USE_BACKEND } from './api';
import {
  getVenues,
  saveVenues,
  getVenueRequests,
  saveVenueRequests,
  getSubEvents,
  saveSubEvents,
  addNotification,
} from '../utils/storage';
import { checkTimeOverlap } from '../utils/validators';

export { checkTimeOverlap };

const delay = (ms = 100) => new Promise((resolve) => setTimeout(resolve, ms));

export const venueService = {
  // Venues CRUD
  async getAllVenues() {
    if (USE_BACKEND) {
      const { data } = await apiClient.get('/venues');
      saveVenues(data);
      return data;
    }
    await delay();
    return getVenues();
  },

  async addVenue(venueData) {
    if (USE_BACKEND) {
      const { data } = await apiClient.post('/venues', venueData);
      return data;
    }
    await delay();
    const all = getVenues();
    const newVenue = {
      id: `ven_${Date.now()}`,
      status: 'available',
      ...venueData,
    };
    all.unshift(newVenue);
    saveVenues(all);
    return newVenue;
  },

  async updateVenue(id, venueData) {
    if (USE_BACKEND) {
      const { data } = await apiClient.put(`/venues/${id}`, venueData);
      return data;
    }
    await delay();
    const all = getVenues();
    const idx = all.findIndex((v) => v.id === id);
    if (idx === -1) throw new Error('Venue not found');
    all[idx] = { ...all[idx], ...venueData };
    saveVenues(all);
    return all[idx];
  },

  async deleteVenue(id) {
    if (USE_BACKEND) {
      const { data } = await apiClient.delete(`/venues/${id}`);
      return data;
    }
    await delay();
    const all = getVenues().filter((v) => v.id !== id);
    saveVenues(all);
    return { id };
  },

  // Venue Requests
  async getAllVenueRequests() {
    if (USE_BACKEND) {
      const { data } = await apiClient.get('/venue-requests');
      saveVenueRequests(data);
      return data;
    }
    await delay();
    return getVenueRequests();
  },

  async submitVenueRequest(payload) {
    if (USE_BACKEND) {
      const { data } = await apiClient.post('/venue-requests', payload);
      return data;
    }
    await delay();
    const allRequests = getVenueRequests();

    const conflict = allRequests.find(
      (r) =>
        r.venueId === payload.venueId &&
        r.date === payload.date &&
        r.status === 'approved' &&
        checkTimeOverlap(payload.startTime, payload.endTime, r.startTime, r.endTime)
    );

    if (conflict) {
      throw new Error(
        `Slot conflict! Venue is already approved for "${conflict.subEventName}" (${conflict.startTime} - ${conflict.endTime}).`
      );
    }

    const newReq = {
      id: `vr_${Date.now()}`,
      status: 'pending',
      approvedBy: null,
      approvalDate: null,
      rejectionReason: null,
      createdAt: new Date().toISOString().split('T')[0],
      ...payload,
    };

    allRequests.unshift(newReq);
    saveVenueRequests(allRequests);

    if (payload.subEventId) {
      const subEvents = getSubEvents();
      const updatedSub = subEvents.map((se) =>
        se.id === payload.subEventId
          ? {
              ...se,
              venueId: payload.venueId,
              venueName: payload.venueName,
              eventDate: payload.date,
              startTime: payload.startTime,
              endTime: payload.endTime,
              venueStatus: 'pending_venue',
              status: 'pending_venue',
            }
          : se
      );
      saveSubEvents(updatedSub);
    }

    addNotification({
      title: 'New Venue Request',
      message: `${payload.managerName} requested ${payload.venueName} for "${payload.subEventName}".`,
      type: 'warning',
      role: 'super_admin',
    });

    return newReq;
  },

  async approveVenueRequest(requestId, approverName) {
    if (USE_BACKEND) {
      const { data } = await apiClient.put(`/venue-requests/${requestId}/approve`, { approverName });
      return data;
    }

    await delay();
    const allRequests = getVenueRequests();
    const target = allRequests.find((r) => r.id === requestId);
    if (!target) throw new Error('Request not found');

    const conflict = allRequests.find(
      (r) =>
        r.id !== requestId &&
        r.venueId === target.venueId &&
        r.date === target.date &&
        r.status === 'approved' &&
        checkTimeOverlap(target.startTime, target.endTime, r.startTime, r.endTime)
    );

    if (conflict) {
      throw new Error(
        `Cannot approve: Slot already confirmed for "${conflict.subEventName}" (${conflict.startTime} - ${conflict.endTime}).`
      );
    }

    const updated = {
      ...target,
      status: 'approved',
      approvedBy: approverName || 'Super Admin',
      approvalDate: new Date().toISOString().split('T')[0],
      rejectionReason: null,
    };

    const updatedList = allRequests.map((r) => (r.id === requestId ? updated : r));
    saveVenueRequests(updatedList);

    if (target.subEventId) {
      const subEvents = getSubEvents();
      const updatedSub = subEvents.map((se) =>
        se.id === target.subEventId
          ? {
              ...se,
              venueStatus: 'venue_approved',
              status: 'published',
            }
          : se
      );
      saveSubEvents(updatedSub);
    }

    addNotification({
      title: 'Venue Request Approved',
      message: `Venue ${target.venueName} approved for "${target.subEventName}". Event is now published!`,
      type: 'success',
      role: 'event_manager',
    });

    return updated;
  },

  async rejectVenueRequest(requestId, reason, approverName) {
    if (USE_BACKEND) {
      const { data } = await apiClient.put(`/venue-requests/${requestId}/reject`, {
        reason,
        approverName,
      });
      return data;
    }

    await delay();
    const allRequests = getVenueRequests();
    const target = allRequests.find((r) => r.id === requestId);
    if (!target) throw new Error('Request not found');

    const updated = {
      ...target,
      status: 'rejected',
      approvedBy: approverName || 'Super Admin',
      approvalDate: new Date().toISOString().split('T')[0],
      rejectionReason: reason || 'Venue unavailable or reserved.',
    };

    const updatedList = allRequests.map((r) => (r.id === requestId ? updated : r));
    saveVenueRequests(updatedList);

    if (target.subEventId) {
      const subEvents = getSubEvents();
      const updatedSub = subEvents.map((se) =>
        se.id === target.subEventId
          ? {
              ...se,
              venueStatus: 'venue_rejected',
              status: 'pending_venue',
            }
          : se
      );
      saveSubEvents(updatedSub);
    }

    addNotification({
      title: 'Venue Request Rejected',
      message: `Venue request for "${target.subEventName}" was denied. Reason: ${reason}. You may request an alternate venue.`,
      type: 'warning',
      role: 'event_manager',
    });

    return updated;
  },
};
