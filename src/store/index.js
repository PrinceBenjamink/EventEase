import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import eventsReducer from './slices/eventsSlice';
import venuesReducer from './slices/venuesSlice';
import registrationsReducer from './slices/registrationsSlice';
import notificationsReducer from './slices/notificationsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    events: eventsReducer,
    venues: venuesReducer,
    bookings: venuesReducer, // alias so state.bookings is always valid
    registrations: registrationsReducer,
    notifications: notificationsReducer,
  },
});
