import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store';
import { AppRoutes } from './routes/AppRoutes';
import { Toaster } from 'sonner';
import { initStorage, getCurrentUser } from './utils/storage';
import { fetchAllEvents } from './store/slices/eventsSlice';
import { fetchVenuesAndRequests } from './store/slices/venuesSlice';
import { fetchAllRegistrations } from './store/slices/registrationsSlice';
import { USE_BACKEND } from './services/api';
import { authService } from './services/authService';
import { setUser } from './store/slices/authSlice';

// Initialize local fallback cache
initStorage();

const bootstrapApp = async () => {
  if (USE_BACKEND) {
    try {
      const existingToken = localStorage.getItem('eventease_token');
      const current = getCurrentUser();
      if (!existingToken || existingToken.startsWith('mock-token-')) {
        const user = await authService.switchRole(current?.role || 'super_admin');
        store.dispatch(setUser(user));
      }
    } catch (err) {
      console.warn('Backend bootstrap fallback to local cache:', err.message);
    }
  }
  store.dispatch(fetchAllEvents());
  store.dispatch(fetchVenuesAndRequests());
  store.dispatch(fetchAllRegistrations());
};

bootstrapApp();

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AppRoutes />
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{
            style: {
              borderRadius: '12px',
              fontFamily: 'inherit',
            },
          }}
        />
      </BrowserRouter>
    </Provider>
  );
}
