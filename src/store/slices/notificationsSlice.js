import { createSlice } from '@reduxjs/toolkit';
import { getNotifications, saveNotifications } from '../../utils/storage';

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState: {
    items: getNotifications(),
    unreadCount: getNotifications().filter((n) => !n.read).length,
  },
  reducers: {
    markAsRead: (state, action) => {
      state.items = state.items.map((n) =>
        n.id === action.payload ? { ...n, read: true } : n
      );
      state.unreadCount = state.items.filter((n) => !n.read).length;
      saveNotifications(state.items);
    },
    markAllAsRead: (state) => {
      state.items = state.items.map((n) => ({ ...n, read: true }));
      state.unreadCount = 0;
      saveNotifications(state.items);
    },
    pushNotification: (state, action) => {
      state.items.unshift(action.payload);
      state.unreadCount += 1;
      saveNotifications(state.items);
    },
  },
});

export const { markAsRead, markAllAsRead, pushNotification } = notificationsSlice.actions;
export default notificationsSlice.reducer;
