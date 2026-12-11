import {
  INITIAL_USERS,
  INITIAL_VENUES,
  INITIAL_MAIN_EVENTS,
  INITIAL_SUB_EVENTS,
  INITIAL_VENUE_REQUESTS,
  INITIAL_MAIN_REGISTRATIONS,
  INITIAL_SUB_REGISTRATIONS,
  INITIAL_ENTRY_LOGS,
  INITIAL_FOOD_LOGS,
  INITIAL_NOTIFICATIONS,
} from '../mock/mockData';

const KEYS = {
  USERS: 'eventease2_users',
  CURRENT_USER: 'eventease2_current_user',
  VENUES: 'eventease2_venues',
  MAIN_EVENTS: 'eventease2_main_events',
  SUB_EVENTS: 'eventease2_sub_events',
  VENUE_REQUESTS: 'eventease2_venue_requests',
  MAIN_REGISTRATIONS: 'eventease2_main_registrations',
  SUB_REGISTRATIONS: 'eventease2_sub_registrations',
  ENTRY_LOGS: 'eventease2_entry_logs',
  FOOD_LOGS: 'eventease2_food_logs',
  NOTIFICATIONS: 'eventease2_notifications',
};

const getStorage = (key, fallback) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (e) {
    console.error('Storage Read Error:', e);
    return fallback;
  }
};

const setStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Storage Write Error:', e);
  }
};

export const initStorage = () => {
  if (!localStorage.getItem(KEYS.USERS)) setStorage(KEYS.USERS, INITIAL_USERS);
  if (!localStorage.getItem(KEYS.CURRENT_USER)) setStorage(KEYS.CURRENT_USER, INITIAL_USERS[0]); // default Super Admin
  if (!localStorage.getItem(KEYS.VENUES)) setStorage(KEYS.VENUES, INITIAL_VENUES);
  if (!localStorage.getItem(KEYS.MAIN_EVENTS)) setStorage(KEYS.MAIN_EVENTS, INITIAL_MAIN_EVENTS);
  if (!localStorage.getItem(KEYS.SUB_EVENTS)) setStorage(KEYS.SUB_EVENTS, INITIAL_SUB_EVENTS);
  if (!localStorage.getItem(KEYS.VENUE_REQUESTS)) setStorage(KEYS.VENUE_REQUESTS, INITIAL_VENUE_REQUESTS);
  if (!localStorage.getItem(KEYS.MAIN_REGISTRATIONS)) setStorage(KEYS.MAIN_REGISTRATIONS, INITIAL_MAIN_REGISTRATIONS);
  if (!localStorage.getItem(KEYS.SUB_REGISTRATIONS)) setStorage(KEYS.SUB_REGISTRATIONS, INITIAL_SUB_REGISTRATIONS);
  if (!localStorage.getItem(KEYS.ENTRY_LOGS)) setStorage(KEYS.ENTRY_LOGS, INITIAL_ENTRY_LOGS);
  if (!localStorage.getItem(KEYS.FOOD_LOGS)) setStorage(KEYS.FOOD_LOGS, INITIAL_FOOD_LOGS);
  if (!localStorage.getItem(KEYS.NOTIFICATIONS)) setStorage(KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
};

// Users
export const getUsers = () => getStorage(KEYS.USERS, INITIAL_USERS);
export const saveUsers = (users) => setStorage(KEYS.USERS, users);
export const getCurrentUser = () => getStorage(KEYS.CURRENT_USER, INITIAL_USERS[0]);
export const setCurrentUser = (user) => setStorage(KEYS.CURRENT_USER, user);

// Venues
export const getVenues = () => getStorage(KEYS.VENUES, INITIAL_VENUES);
export const saveVenues = (venues) => setStorage(KEYS.VENUES, venues);

// Main Events
export const getMainEvents = () => getStorage(KEYS.MAIN_EVENTS, INITIAL_MAIN_EVENTS);
export const saveMainEvents = (events) => setStorage(KEYS.MAIN_EVENTS, events);

// Sub Events
export const getSubEvents = () => getStorage(KEYS.SUB_EVENTS, INITIAL_SUB_EVENTS);
export const saveSubEvents = (subEvents) => setStorage(KEYS.SUB_EVENTS, subEvents);

// Venue Requests
export const getVenueRequests = () => getStorage(KEYS.VENUE_REQUESTS, INITIAL_VENUE_REQUESTS);
export const saveVenueRequests = (requests) => setStorage(KEYS.VENUE_REQUESTS, requests);

// Main Registrations (QR Type 1)
export const getMainRegistrations = () => getStorage(KEYS.MAIN_REGISTRATIONS, INITIAL_MAIN_REGISTRATIONS);
export const saveMainRegistrations = (regs) => setStorage(KEYS.MAIN_REGISTRATIONS, regs);

// Sub Registrations (QR Type 2)
export const getSubRegistrations = () => getStorage(KEYS.SUB_REGISTRATIONS, INITIAL_SUB_REGISTRATIONS);
export const saveSubRegistrations = (regs) => setStorage(KEYS.SUB_REGISTRATIONS, regs);

// Logs
export const getEntryLogs = () => getStorage(KEYS.ENTRY_LOGS, INITIAL_ENTRY_LOGS);
export const saveEntryLogs = (logs) => setStorage(KEYS.ENTRY_LOGS, logs);

export const getFoodLogs = () => getStorage(KEYS.FOOD_LOGS, INITIAL_FOOD_LOGS);
export const saveFoodLogs = (logs) => setStorage(KEYS.FOOD_LOGS, logs);

// Notifications
export const getNotifications = () => getStorage(KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
export const saveNotifications = (n) => setStorage(KEYS.NOTIFICATIONS, n);
export const addNotification = (item) => {
  const notifs = getNotifications();
  const newNotif = {
    id: `notif_${Date.now()}`,
    time: 'Just now',
    read: false,
    ...item,
  };
  const updated = [newNotif, ...notifs];
  saveNotifications(updated);
  return updated;
};

// Reset demo data
export const resetDemoData = () => {
  setStorage(KEYS.USERS, INITIAL_USERS);
  setStorage(KEYS.CURRENT_USER, INITIAL_USERS[0]);
  setStorage(KEYS.VENUES, INITIAL_VENUES);
  setStorage(KEYS.MAIN_EVENTS, INITIAL_MAIN_EVENTS);
  setStorage(KEYS.SUB_EVENTS, INITIAL_SUB_EVENTS);
  setStorage(KEYS.VENUE_REQUESTS, INITIAL_VENUE_REQUESTS);
  setStorage(KEYS.MAIN_REGISTRATIONS, INITIAL_MAIN_REGISTRATIONS);
  setStorage(KEYS.SUB_REGISTRATIONS, INITIAL_SUB_REGISTRATIONS);
  setStorage(KEYS.ENTRY_LOGS, INITIAL_ENTRY_LOGS);
  setStorage(KEYS.FOOD_LOGS, INITIAL_FOOD_LOGS);
  setStorage(KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
};
