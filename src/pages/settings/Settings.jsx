import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import { ConfirmationDialog } from '../../components/common/ConfirmationDialog';
import { resetDemoData } from '../../utils/storage';
import { COLLEGE_INFO } from '../../mock/mockData';
import {
  User,
  Shield,
  RotateCcw,
  Building,
  CheckCircle2,
  ScanLine,
  Utensils,
  Layers,
  GraduationCap,
} from 'lucide-react';
import { toast } from 'sonner';

export const Settings = () => {
  const { user, role, allUsers, loginAsDemo } = useAuth();
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);

  const handleResetData = () => {
    resetDemoData();
    toast.success('EventEase 2.0 demo data restored to initial state! Reloading...');
    setTimeout(() => {
      window.location.reload();
    }, 600);
  };

  const rolePersonas = [
    { role: 'super_admin', label: 'Super Admin', desc: 'Dr. K. Sudhakar (Chief Organiser)', icon: Shield },
    { role: 'event_manager', label: 'Event Manager', desc: 'Prof. Ramesh Kumar (Fine Arts Lead)', icon: Layers },
    { role: 'student', label: 'Student', desc: 'Rahul Sharma (3rd Year CSE)', icon: GraduationCap },
    { role: 'registration_staff', label: 'Registration Staff', desc: 'Karthik N. (Gate Scanner)', icon: ScanLine },
    { role: 'food_staff', label: 'Food Staff', desc: 'Murugan S. (Lunch Counter)', icon: Utensils },
  ];

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <PageHeader
        title="Settings & Platform Governance"
        subtitle="Manage Sri Eshwar College parameters, toggle between 5 demo roles, and restore initial mock datasets"
      />

      {/* College Profile Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-subtle space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-brand-teal text-white flex items-center justify-center font-extrabold text-xl shadow-sm">
            SECE
          </div>
          <div>
            <h3 className="text-lg font-bold text-brand-dark">{COLLEGE_INFO.name}</h3>
            <p className="text-xs text-brand-teal font-semibold">Configured Institutional Domain: {COLLEGE_INFO.domain}</p>
            <p className="text-xs text-slate-500 mt-0.5">{COLLEGE_INFO.location}</p>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center gap-6 text-xs text-slate-600">
          <div>
            <span className="text-slate-400 block font-medium">Logged Account:</span>
            <span className="font-bold text-brand-dark">{user?.name}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Role:</span>
            <span className="font-semibold text-brand-teal capitalize">{role.replace('_', ' ')}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Email:</span>
            <span className="font-mono text-slate-700">{user?.email}</span>
          </div>
        </div>
      </div>

      {/* 5-Role Demo Switcher */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-subtle space-y-4">
        <div>
          <h3 className="text-base font-bold text-brand-dark flex items-center gap-2">
            <Shield className="w-5 h-5 text-brand-teal" />
            <span>Switch Role Persona (5 Roles)</span>
          </h3>
          <p className="text-xs text-slate-500">
            Easily toggle between Super Admin, Event Manager, Student, Registration Staff, and Food Staff to test multi-tier workflows.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {rolePersonas.map((persona) => {
            const Icon = persona.icon;
            const isActive = role === persona.role;

            return (
              <button
                key={persona.role}
                onClick={() => loginAsDemo(persona.role)}
                className={`p-3.5 rounded-xl border text-left transition-all flex items-start justify-between ${
                  isActive
                    ? 'border-brand-teal bg-brand-mint/40 shadow-sm'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className="p-1.5 rounded-lg bg-slate-100 text-slate-600 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-xs text-brand-dark block">
                      {persona.label}
                    </span>
                    <span className="text-[10px] text-slate-500 block leading-tight mt-0.5">
                      {persona.desc}
                    </span>
                  </div>
                </div>

                {isActive && (
                  <span className="text-[10px] font-bold bg-brand-teal text-white px-2 py-0.5 rounded">
                    Active
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Access Control Business Rules */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-subtle space-y-4">
        <h3 className="text-base font-bold text-brand-dark flex items-center gap-2">
          <Building className="w-5 h-5 text-brand-teal" />
          <span>EventEase 2.0 Governance Rules</span>
        </h3>

        <div className="space-y-2.5 text-xs text-slate-600">
          <div className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
            <CheckCircle2 className="w-4 h-4 text-brand-teal flex-shrink-0 mt-0.5" />
            <span>
              <strong>Hierarchy:</strong> Super Admin creates Main Events. Approved Event Managers create Sub-events under assigned festivals.
            </span>
          </div>

          <div className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
            <CheckCircle2 className="w-4 h-4 text-brand-teal flex-shrink-0 mt-0.5" />
            <span>
              <strong>Venue Clearance:</strong> Sub-events cannot be published until venue approval is granted. Overlapping approved bookings are strictly blocked using <code className="font-mono bg-white px-1 py-0.5 rounded border border-slate-200">newStart &lt; existingEnd &amp;&amp; newEnd &gt; existingStart</code>.
            </span>
          </div>

          <div className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
            <CheckCircle2 className="w-4 h-4 text-brand-teal flex-shrink-0 mt-0.5" />
            <span>
              <strong>Tri-Tier QR Architecture:</strong> QR Type 1 (Main Event Entry Pass for gate and food) is distinct from QR Type 2 (Sub-event Competition Pass) and QR Type 3 (Attendance Session QR).
            </span>
          </div>
        </div>
      </div>

      {/* Reset Demo Data Card */}
      <div className="bg-rose-50/50 rounded-2xl border border-rose-200 p-6 shadow-subtle flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-rose-900 flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-rose-600" />
            <span>Reset EventEase 2.0 Demo Data</span>
          </h3>
          <p className="text-xs text-rose-700 mt-1 max-w-md">
            Restores all Main Events (INFERNO 2027), 8 sub-events, 10 campus venues, and student passes back to clean seed data.
          </p>
        </div>

        <Button variant="danger" size="sm" onClick={() => setIsResetDialogOpen(true)}>
          Reset Demo Data
        </Button>
      </div>

      <ConfirmationDialog
        isOpen={isResetDialogOpen}
        onClose={() => setIsResetDialogOpen(false)}
        onConfirm={handleResetData}
        title="Reset All Demo Data"
        description="This will clear your local storage modifications and restore initial mock events, venues, bookings, and registrations. Are you sure?"
        confirmText="Confirm Reset"
      />
    </div>
  );
};
