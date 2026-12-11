import apiClient, { USE_BACKEND } from './api';
import {
  getMainEvents,
  saveMainEvents,
  getSubEvents,
  saveSubEvents,
  addNotification,
} from '../utils/storage';

const delay = (ms = 100) => new Promise((resolve) => setTimeout(resolve, ms));

export const eventService = {
  // Main Events
  async getAllMainEvents() {
    if (USE_BACKEND) {
      const { data } = await apiClient.get('/main-events');
      saveMainEvents(data);
      return data;
    }
    await delay();
    return getMainEvents();
  },

  async getMainEventById(id) {
    if (USE_BACKEND) {
      const { data } = await apiClient.get(`/main-events/${id}`);
      return data;
    }
    await delay();
    const ev = getMainEvents().find((e) => e.id === id);
    if (!ev) throw new Error('Main Event not found');
    return ev;
  },

  async createMainEvent(payload) {
    if (USE_BACKEND) {
      const { data } = await apiClient.post('/main-events', payload);
      return data;
    }
    await delay();
    const all = getMainEvents();
    const newMain = {
      id: `me_${Date.now()}`,
      registeredCount: 0,
      assignedManagerIds: payload.assignedManagerIds || [],
      foodDistributionEligible: true,
      createdAt: new Date().toISOString().split('T')[0],
      ...payload,
    };
    all.unshift(newMain);
    saveMainEvents(all);
    addNotification({
      title: 'New Main Event Created',
      message: `"${newMain.name}" has been published by Super Admin.`,
      type: 'success',
      role: 'all',
    });
    return newMain;
  },

  async updateMainEvent(id, payload) {
    if (USE_BACKEND) {
      const { data } = await apiClient.put(`/main-events/${id}`, payload);
      return data;
    }
    await delay();
    const all = getMainEvents();
    const idx = all.findIndex((e) => e.id === id);
    if (idx === -1) throw new Error('Main Event not found');
    all[idx] = { ...all[idx], ...payload };
    saveMainEvents(all);
    return all[idx];
  },

  async deleteMainEvent(id) {
    if (USE_BACKEND) {
      const { data } = await apiClient.delete(`/main-events/${id}`);
      return data;
    }
    await delay();
    const all = getMainEvents().filter((e) => e.id !== id);
    saveMainEvents(all);
    return { id };
  },

  // Sub Events
  async getAllSubEvents() {
    if (USE_BACKEND) {
      const { data } = await apiClient.get('/sub-events');
      saveSubEvents(data);
      return data;
    }
    await delay();
    return getSubEvents();
  },

  async getSubEventsByMainEvent(mainEventId) {
    if (USE_BACKEND) {
      const { data } = await apiClient.get(`/sub-events?mainEventId=${mainEventId}`);
      return data;
    }
    await delay();
    return getSubEvents().filter((se) => se.parentMainEventId === mainEventId);
  },

  async createSubEvent(payload) {
    if (USE_BACKEND) {
      const { data } = await apiClient.post('/sub-events', payload);
      return data;
    }
    await delay();
    const all = getSubEvents();
    const newSub = {
      id: `se_${Date.now()}`,
      registeredCount: 0,
      venueStatus: 'pending_venue',
      status: 'pending_venue',
      attendanceSessionCode: `ATT-${(payload.name || 'SE').slice(0, 4).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
      ...payload,
    };
    all.unshift(newSub);
    saveSubEvents(all);
    addNotification({
      title: 'New Sub-Event Created',
      message: `"${newSub.name}" created under ${newSub.parentMainEventName}. Venue clearance requested.`,
      type: 'info',
      role: 'super_admin',
    });
    return newSub;
  },

  async updateSubEvent(id, payload) {
    if (USE_BACKEND) {
      const { data } = await apiClient.put(`/sub-events/${id}`, payload);
      return data;
    }
    await delay();
    const all = getSubEvents();
    const idx = all.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error('Sub-event not found');
    all[idx] = { ...all[idx], ...payload };
    saveSubEvents(all);
    return all[idx];
  },

  async deleteSubEvent(id) {
    if (USE_BACKEND) {
      const { data } = await apiClient.delete(`/sub-events/${id}`);
      return data;
    }
    await delay();
    const all = getSubEvents().filter((s) => s.id !== id);
    saveSubEvents(all);
    return { id };
  },
};
