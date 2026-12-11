import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';

// Public Auth Pages
import { Login } from '../pages/auth/Login';
import { StudentRegister } from '../pages/auth/StudentRegister';
import { ManagerRegister } from '../pages/auth/ManagerRegister';
import { ForgotPassword } from '../pages/auth/ForgotPassword';

// Lazy Loaded Protected Pages
const Dashboard = lazy(() =>
  import('../pages/dashboard/Dashboard').then((m) => ({ default: m.Dashboard }))
);
const EventsList = lazy(() =>
  import('../pages/events/EventsList').then((m) => ({ default: m.EventsList }))
);
const EventDetails = lazy(() =>
  import('../pages/events/EventDetails').then((m) => ({ default: m.EventDetails }))
);
const VenuesList = lazy(() =>
  import('../pages/venues/VenuesList').then((m) => ({ default: m.VenuesList }))
);
const VenueAvailabilityCalendar = lazy(() =>
  import('../pages/venues/VenueAvailabilityCalendar').then((m) => ({
    default: m.VenueAvailabilityCalendar,
  }))
);
const MyBookings = lazy(() =>
  import('../pages/bookings/MyBookings').then((m) => ({ default: m.MyBookings }))
);
const ApprovalDashboard = lazy(() =>
  import('../pages/approvals/ApprovalDashboard').then((m) => ({
    default: m.ApprovalDashboard,
  }))
);
const RegistrationsList = lazy(() =>
  import('../pages/registration/RegistrationsList').then((m) => ({
    default: m.RegistrationsList,
  }))
);
const Reports = lazy(() =>
  import('../pages/reports/Reports').then((m) => ({ default: m.Reports }))
);
const Settings = lazy(() =>
  import('../pages/settings/Settings').then((m) => ({ default: m.Settings }))
);

// Super Admin Pages
const MainEventsManagement = lazy(() =>
  import('../pages/super-admin/MainEventsManagement').then((m) => ({
    default: m.MainEventsManagement,
  }))
);
const ManagerApprovals = lazy(() =>
  import('../pages/super-admin/ManagerApprovals').then((m) => ({
    default: m.ManagerApprovals,
  }))
);
const StaffManagement = lazy(() =>
  import('../pages/super-admin/StaffManagement').then((m) => ({
    default: m.StaffManagement,
  }))
);

// Event Manager Pages
const SubEventsManagement = lazy(() =>
  import('../pages/event-manager/SubEventsManagement').then((m) => ({
    default: m.SubEventsManagement,
  }))
);
const SubEventAttendance = lazy(() =>
  import('../pages/event-manager/SubEventAttendance').then((m) => ({
    default: m.SubEventAttendance,
  }))
);

// Student Pages
const StudentQRTickets = lazy(() =>
  import('../pages/student/StudentQRTickets').then((m) => ({
    default: m.StudentQRTickets,
  }))
);
const StudentAttendanceHistory = lazy(() =>
  import('../pages/student/StudentAttendanceHistory').then((m) => ({
    default: m.StudentAttendanceHistory,
  }))
);

// Registration Staff Pages
const EntryVerificationScanner = lazy(() =>
  import('../pages/registration-staff/EntryVerificationScanner').then((m) => ({
    default: m.EntryVerificationScanner,
  }))
);
const EntryVerificationHistory = lazy(() =>
  import('../pages/registration-staff/EntryVerificationHistory').then((m) => ({
    default: m.EntryVerificationHistory,
  }))
);

// Food Staff Pages
const FoodDistributionScanner = lazy(() =>
  import('../pages/food-staff/FoodDistributionScanner').then((m) => ({
    default: m.FoodDistributionScanner,
  }))
);
const FoodDistributionHistory = lazy(() =>
  import('../pages/food-staff/FoodDistributionHistory').then((m) => ({
    default: m.FoodDistributionHistory,
  }))
);

const PageLoader = () => (
  <div className="p-8">
    <LoadingSkeleton count={3} />
  </div>
);

export const AppRoutes = () => {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public Authentication Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<StudentRegister />} />
        <Route path="/student-register" element={<StudentRegister />} />
        <Route path="/manager-register" element={<ManagerRegister />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Protected Dashboard Layout */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="events" element={<EventsList />} />
          <Route path="events/:id" element={<EventDetails />} />
          <Route path="venues" element={<VenuesList />} />
          <Route path="venues/calendar" element={<VenueAvailabilityCalendar />} />
          <Route path="my-bookings" element={<MyBookings />} />

          {/* Super Admin Routes */}
          <Route
            path="super-admin/main-events"
            element={
              <ProtectedRoute allowedRoles={['super_admin']}>
                <MainEventsManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="super-admin/managers"
            element={
              <ProtectedRoute allowedRoles={['super_admin']}>
                <ManagerApprovals />
              </ProtectedRoute>
            }
          />
          <Route
            path="super-admin/staff"
            element={
              <ProtectedRoute allowedRoles={['super_admin']}>
                <StaffManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="approvals"
            element={
              <ProtectedRoute allowedRoles={['super_admin']}>
                <ApprovalDashboard />
              </ProtectedRoute>
            }
          />

          {/* Event Manager Routes */}
          <Route
            path="manager/sub-events"
            element={
              <ProtectedRoute allowedRoles={['event_manager', 'super_admin']}>
                <SubEventsManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="manager/attendance"
            element={
              <ProtectedRoute allowedRoles={['event_manager', 'super_admin']}>
                <SubEventAttendance />
              </ProtectedRoute>
            }
          />

          {/* Student Routes */}
          <Route
            path="student/qr-tickets"
            element={
              <ProtectedRoute allowedRoles={['student', 'super_admin']}>
                <StudentQRTickets />
              </ProtectedRoute>
            }
          />
          <Route
            path="student/attendance-history"
            element={
              <ProtectedRoute allowedRoles={['student', 'super_admin']}>
                <StudentAttendanceHistory />
              </ProtectedRoute>
            }
          />

          {/* Registration Staff Routes */}
          <Route
            path="attendance"
            element={
              <ProtectedRoute allowedRoles={['registration_staff', 'super_admin']}>
                <EntryVerificationScanner />
              </ProtectedRoute>
            }
          />
          <Route
            path="staff/entry-history"
            element={
              <ProtectedRoute allowedRoles={['registration_staff', 'super_admin']}>
                <EntryVerificationHistory />
              </ProtectedRoute>
            }
          />

          {/* Food Staff Routes */}
          <Route
            path="staff/food-scanner"
            element={
              <ProtectedRoute allowedRoles={['food_staff', 'super_admin']}>
                <FoodDistributionScanner />
              </ProtectedRoute>
            }
          />
          <Route
            path="staff/food-history"
            element={
              <ProtectedRoute allowedRoles={['food_staff', 'super_admin']}>
                <FoodDistributionHistory />
              </ProtectedRoute>
            }
          />

          {/* General Management & Reporting */}
          <Route
            path="registrations"
            element={
              <ProtectedRoute allowedRoles={['super_admin', 'event_manager']}>
                <RegistrationsList />
              </ProtectedRoute>
            }
          />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
};
