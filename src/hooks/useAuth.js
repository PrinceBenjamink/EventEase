import { useSelector, useDispatch } from 'react-redux';
import { setUser, logoutUser } from '../store/slices/authSlice';
import { fetchAllRegistrations } from '../store/slices/registrationsSlice';
import { fetchAllEvents } from '../store/slices/eventsSlice';
import { fetchVenuesAndRequests } from '../store/slices/venuesSlice';
import { authService } from '../services/authService';
import { getUsers } from '../utils/storage';
import { toast } from 'sonner';

export const useAuth = () => {
  const dispatch = useDispatch();
  const { user, isAuthenticated, role, loading } = useSelector((state) => state.auth);

  const loginAsDemo = async (targetRole) => {
    try {
      const switchedUser = await authService.switchRole(targetRole);
      dispatch(setUser(switchedUser));
      dispatch(fetchAllEvents());
      dispatch(fetchVenuesAndRequests());
      dispatch(fetchAllRegistrations());
      const roleTitles = {
        super_admin: 'Super Admin',
        event_manager: 'Event Manager',
        student: 'Student',
        registration_staff: 'Registration Staff',
        food_staff: 'Food Staff',
      };
      toast.success(`Active persona: ${switchedUser.name} (${roleTitles[targetRole] || targetRole})`);
      return switchedUser;
    } catch (err) {
      toast.error(err.message || 'Failed to switch role');
    }
  };

  const loginWithCredentials = async (email, selectedRole) => {
    try {
      const loggedUser = await authService.login(email, selectedRole);
      dispatch(setUser(loggedUser));
      dispatch(fetchAllEvents());
      dispatch(fetchVenuesAndRequests());
      dispatch(fetchAllRegistrations());
      toast.success(`Welcome back, ${loggedUser.name}!`);
      return loggedUser;
    } catch (err) {
      toast.error(err.message || 'Login failed');
      throw err;
    }
  };

  const logout = async () => {
    await authService.logout();
    dispatch(logoutUser());
    toast.info('Logged out successfully');
  };

  const allUsers = getUsers();

  return {
    user,
    isAuthenticated,
    role,
    loading,
    loginAsDemo,
    loginWithCredentials,
    logout,
    allUsers,
    isSuperAdmin: role === 'super_admin',
    isEventManager: role === 'event_manager',
    isStudent: role === 'student',
    isRegistrationStaff: role === 'registration_staff',
    isFoodStaff: role === 'food_staff',
    // Permissions
    canCreateMainEvent: role === 'super_admin',
    canManageVenues: role === 'super_admin',
    canApproveManagers: role === 'super_admin',
    canApproveVenues: role === 'super_admin',
    canManageStaff: role === 'super_admin',
    canCreateSubEvent: role === 'event_manager',
    canRequestVenue: role === 'event_manager',
    canVerifyGateEntry: role === 'registration_staff' || role === 'super_admin',
    canDistributeFood: role === 'food_staff' || role === 'super_admin',
    canTakeSubEventAttendance: role === 'event_manager' || role === 'super_admin',
  };
};
