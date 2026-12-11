import { createSlice } from '@reduxjs/toolkit';
import { getCurrentUser, setCurrentUser } from '../../utils/storage';

const initialUser = getCurrentUser();

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: initialUser,
    isAuthenticated: !!initialUser,
    role: initialUser ? initialUser.role : 'super_admin',
    loading: false,
    error: null,
  },
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
      state.role = action.payload ? action.payload.role : 'student';
      setCurrentUser(action.payload);
    },
    logoutUser: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.role = 'guest';
      localStorage.removeItem('eventease2_current_user');
      localStorage.removeItem('eventease_token');
    },
  },
});

export const { setUser, logoutUser } = authSlice.actions;
export default authSlice.reducer;
