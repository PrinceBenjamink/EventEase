import { useSelector, useDispatch } from 'react-redux';
import { markAsRead, markAllAsRead } from '../store/slices/notificationsSlice';

export const useNotifications = () => {
  const dispatch = useDispatch();
  const { items, unreadCount } = useSelector((state) => state.notifications);
  const { role } = useSelector((state) => state.auth);

  // Filter notifications relevant to current user role or 'all'
  const relevantNotifications = items.filter(
    (n) => n.role === 'all' || n.role === role
  );

  return {
    notifications: relevantNotifications,
    unreadCount,
    markNotificationAsRead: (id) => dispatch(markAsRead(id)),
    markAllNotificationsAsRead: () => dispatch(markAllAsRead()),
  };
};
