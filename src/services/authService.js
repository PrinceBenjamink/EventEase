import apiClient, { USE_BACKEND } from './api';
import {
  getUsers,
  saveUsers,
  setCurrentUser,
  addNotification,
} from '../utils/storage';
import { COLLEGE_INFO } from '../mock/mockData';
import { isValidSeceEmail, isValidRegisterNumber } from '../utils/validators';

const delay = (ms = 100) => new Promise((resolve) => setTimeout(resolve, ms));

export const authService = {
  async login(email, role, password = '') {
    if (USE_BACKEND) {
      const { data } = await apiClient.post('/auth/login', { email, role, password });
      setCurrentUser(data.user);
      localStorage.setItem('eventease_token', data.token);
      return data.user;
    }

    await delay();
    const users = getUsers();
    let user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      user = users.find((u) => u.role === role) || users[0];
    }

    if (user.role === 'event_manager' && user.status === 'pending_approval') {
      throw new Error(
        'Your Event Manager registration is pending Super Admin approval. You will receive access once approved.'
      );
    }

    if (user.role === 'event_manager' && user.status === 'rejected') {
      throw new Error(
        `Event Manager application was rejected by Super Admin: ${user.rejectionReason || 'Not eligible'}`
      );
    }

    setCurrentUser(user);
    localStorage.setItem('eventease_token', `mock-token-${user.id}`);
    return user;
  },

  async switchRole(role) {
    if (USE_BACKEND) {
      const { data } = await apiClient.post('/auth/switch-role', { role });
      setCurrentUser(data.user);
      localStorage.setItem('eventease_token', data.token);
      return data.user;
    }

    await delay(50);
    const users = getUsers();
    const targetUser = users.find(
      (u) => u.role === role && u.status !== 'pending_approval' && u.status !== 'rejected'
    );
    if (!targetUser) throw new Error(`Demo user for role "${role}" not found.`);

    setCurrentUser(targetUser);
    localStorage.setItem('eventease_token', `mock-token-${targetUser.id}`);
    return targetUser;
  },

  async getAllUsers() {
    if (USE_BACKEND) {
      const { data } = await apiClient.get('/users');
      saveUsers(data);
      return data;
    }
    await delay(50);
    return getUsers();
  },

  // Student Registration with College Membership Validation
  async registerStudent(studentData) {
    if (USE_BACKEND) {
      const { data } = await apiClient.post('/auth/register-student', studentData);
      setCurrentUser(data.user);
      localStorage.setItem('eventease_token', data.token);
      return data.user;
    }

    await delay();
    const { name, registerNumber, email, department, year, phone } = studentData;

    if (!isValidSeceEmail(email, COLLEGE_INFO.domain)) {
      throw new Error(
        `Invalid institutional email! Students must use a valid Sri Eshwar College email address (${COLLEGE_INFO.domain}).`
      );
    }

    if (!isValidRegisterNumber(registerNumber)) {
      throw new Error(
        'Invalid Register Number! Sri Eshwar College register numbers must be exactly 12 digits (e.g., 711523104088).'
      );
    }

    const users = getUsers();
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('An account with this college email already exists. Please sign in.');
    }

    const newStudent = {
      id: `usr_std_${Date.now()}`,
      name,
      registerNumber,
      email,
      department,
      year: year || '1st Year',
      phone: phone || '+91 98765 00000',
      role: 'student',
      status: 'approved',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
    };

    users.push(newStudent);
    saveUsers(users);
    setCurrentUser(newStudent);
    return newStudent;
  },

  // Event Manager Registration Request (Starts as Pending Approval!)
  async registerEventManager(managerData) {
    if (USE_BACKEND) {
      const { data } = await apiClient.post('/auth/register-manager', managerData);
      return data;
    }

    await delay();
    const users = getUsers();

    if (users.some((u) => u.email.toLowerCase() === managerData.email.toLowerCase())) {
      throw new Error('An account with this email already exists.');
    }

    const newManager = {
      id: `usr_mgr_${Date.now()}`,
      name: managerData.name,
      email: managerData.email,
      role: 'event_manager',
      designation: managerData.designation || 'Faculty Coordinator',
      department: managerData.department || 'Computer Science',
      phone: managerData.phone || '+91 98421 00000',
      experience: managerData.experience || '3 years event coordination experience',
      status: 'pending_approval',
      assignedMainEventIds: [],
      registeredAt: new Date().toISOString().split('T')[0],
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=250',
    };

    users.push(newManager);
    saveUsers(users);

    addNotification({
      title: 'Event Manager Application Received',
      message: `${newManager.name} (${newManager.department}) applied for Event Manager role. Super Admin approval required.`,
      type: 'warning',
      role: 'super_admin',
    });

    return newManager;
  },

  async approveEventManager(managerId, assignedMainEventId) {
    if (USE_BACKEND) {
      const { data } = await apiClient.put(`/users/${managerId}/approve-manager`, {
        assignedMainEventId,
      });
      return data;
    }

    await delay();
    const users = getUsers();
    const idx = users.findIndex((u) => u.id === managerId);
    if (idx === -1) throw new Error('Manager not found');

    const assignedIds = users[idx].assignedMainEventIds || [];
    if (assignedMainEventId && !assignedIds.includes(assignedMainEventId)) {
      assignedIds.push(assignedMainEventId);
    }

    users[idx] = {
      ...users[idx],
      status: 'approved',
      assignedMainEventIds: assignedIds,
    };
    saveUsers(users);

    addNotification({
      title: 'Event Manager Approved',
      message: `${users[idx].name} has been approved as an Event Manager by Super Admin.`,
      type: 'success',
      role: 'all',
    });

    return users[idx];
  },

  async rejectEventManager(managerId, reason) {
    if (USE_BACKEND) {
      const { data } = await apiClient.put(`/users/${managerId}/reject-manager`, { reason });
      return data;
    }

    await delay();
    const users = getUsers();
    const idx = users.findIndex((u) => u.id === managerId);
    if (idx === -1) throw new Error('Manager not found');

    users[idx] = {
      ...users[idx],
      status: 'rejected',
      rejectionReason: reason || 'Application did not meet coordinator criteria.',
    };
    saveUsers(users);
    return users[idx];
  },

  async createStaffAccount(staffData) {
    if (USE_BACKEND) {
      const { data } = await apiClient.post('/users/staff', staffData);
      return data;
    }

    await delay();
    const users = getUsers();
    const newStaff = {
      id: `usr_stf_${Date.now()}`,
      status: 'active',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=250',
      ...staffData,
    };
    users.push(newStaff);
    saveUsers(users);
    return newStaff;
  },

  async toggleStaffStatus(staffId) {
    if (USE_BACKEND) {
      const { data } = await apiClient.patch(`/users/${staffId}/toggle-status`);
      return data;
    }

    await delay();
    const users = getUsers();
    const idx = users.findIndex((u) => u.id === staffId);
    if (idx === -1) throw new Error('Staff not found');
    users[idx].status = users[idx].status === 'active' ? 'inactive' : 'active';
    saveUsers(users);
    return users[idx];
  },

  async logout() {
    await delay(50);
    localStorage.removeItem('eventease_token');
    return true;
  },
};
