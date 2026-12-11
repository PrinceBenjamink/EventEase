import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { SuperAdminDashboard } from '../super-admin/SuperAdminDashboard';
import { CoordinatorDashboard } from './CoordinatorDashboard';
import { StudentDashboard } from './StudentDashboard';
import { EntryVerificationScanner } from '../registration-staff/EntryVerificationScanner';
import { FoodDistributionScanner } from '../food-staff/FoodDistributionScanner';

export const Dashboard = () => {
  const { role } = useAuth();

  switch (role) {
    case 'super_admin':
      return <SuperAdminDashboard />;
    case 'event_manager':
      return <CoordinatorDashboard />;
    case 'student':
      return <StudentDashboard />;
    case 'registration_staff':
      return <EntryVerificationScanner />;
    case 'food_staff':
      return <FoodDistributionScanner />;
    default:
      return <StudentDashboard />;
  }
};
