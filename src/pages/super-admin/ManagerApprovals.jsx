import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { StatusBadge } from '../../components/common/StatusBadge';
import { authService } from '../../services/authService';
import { getUsers, getMainEvents } from '../../utils/storage';
import { UserCheck, Check, X, Shield, Clock, Layers } from 'lucide-react';
import { toast } from 'sonner';

export const ManagerApprovals = () => {
  const [users, setUsers] = useState(getUsers());
  const { mainEvents: storeMainEvents } = useSelector((state) => state.events);
  const mainEvents = storeMainEvents?.length ? storeMainEvents : getMainEvents();

  const [rejectingUser, setRejectingUser] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [approvingUser, setApprovingUser] = useState(null);
  const [assignedMainEventId, setAssignedMainEventId] = useState(mainEvents[0]?.id || '');

  useEffect(() => {
    authService.getAllUsers().then(setUsers).catch(() => {});
  }, []);

  const managerApplicants = users.filter((u) => u.role === 'event_manager');

  const handleApprove = async () => {
    if (!approvingUser) return;
    try {
      await authService.approveEventManager(approvingUser.id, assignedMainEventId);
      const refreshed = await authService.getAllUsers();
      setUsers(refreshed);
      toast.success(`Approved ${approvingUser.name} as Event Manager!`);
      setApprovingUser(null);
    } catch (err) {
      toast.error(err.message || 'Approval failed');
    }
  };

  const handleReject = async () => {
    if (!rejectingUser) return;
    if (!rejectionReason.trim()) {
      toast.error('Please specify a rejection reason.');
      return;
    }
    try {
      await authService.rejectEventManager(rejectingUser.id, rejectionReason.trim());
      const refreshed = await authService.getAllUsers();
      setUsers(refreshed);
      toast.warning(`Application for ${rejectingUser.name} rejected.`);
      setRejectingUser(null);
      setRejectionReason('');
    } catch (err) {
      toast.error(err.message || 'Rejection failed');
    }
  };

  const columns = [
    {
      header: 'Applicant Details',
      key: 'name',
      render: (item) => (
        <div>
          <span className="font-bold text-brand-dark block text-sm">{item.name}</span>
          <span className="text-xs text-slate-500">{item.email} • {item.phone}</span>
        </div>
      ),
    },
    {
      header: 'Department & Designation',
      key: 'department',
      render: (item) => (
        <div className="text-xs">
          <span className="font-semibold text-brand-dark block">{item.department}</span>
          <span className="text-slate-500">{item.designation}</span>
        </div>
      ),
    },
    {
      header: 'Experience',
      key: 'experience',
      render: (item) => (
        <span className="text-xs text-slate-600 line-clamp-1 max-w-xs block">
          {item.experience || 'Faculty coordinator'}
        </span>
      ),
    },
    {
      header: 'Applied Date',
      key: 'registeredAt',
      render: (item) => (
        <span className="text-xs font-mono text-slate-400">
          {item.registeredAt || '2026-11-20'}
        </span>
      ),
    },
    {
      header: 'Application Status',
      key: 'status',
      render: (item) => (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${
            item.status === 'approved'
              ? 'bg-emerald-100 text-emerald-800'
              : item.status === 'rejected'
              ? 'bg-rose-100 text-rose-800'
              : 'bg-amber-100 text-amber-800'
          }`}
        >
          {item.status === 'pending_approval' ? 'Pending Approval' : item.status}
        </span>
      ),
    },
    {
      header: 'Action',
      key: 'actions',
      className: 'text-right',
      cellClassName: 'text-right',
      render: (item) => (
        <div className="flex items-center justify-end gap-1.5">
          {item.status === 'pending_approval' ? (
            <>
              <button
                onClick={() => setApprovingUser(item)}
                className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                title="Approve & Assign Event"
              >
                <Check className="w-4 h-4" />
              </button>
              <button
                onClick={() => setRejectingUser(item)}
                className="p-1.5 rounded-lg bg-rose-600 text-white hover:bg-rose-700 transition-colors"
                title="Reject Application"
              >
                <X className="w-4 h-4" />
              </button>
            </>
          ) : (
            <span className="text-xs text-slate-400 italic">Processed</span>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Event Manager Registration Approvals"
        subtitle="Review faculty applications to manage sub-events. Only approved managers can log in and create sub-events."
      />

      <DataTable
        columns={columns}
        data={managerApplicants}
        emptyMessage="No Event Manager registration requests."
      />

      {/* Approve & Assign Modal */}
      {approvingUser && (
        <Modal
          isOpen={!!approvingUser}
          onClose={() => setApprovingUser(null)}
          title="Approve Event Manager"
          subtitle={`Authorize ${approvingUser.name} and assign them to a Main Event`}
          maxWidth="max-w-md"
        >
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
              <div><strong>Applicant:</strong> {approvingUser.name}</div>
              <div><strong>Department:</strong> {approvingUser.department}</div>
              <div><strong>Designation:</strong> {approvingUser.designation}</div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Assign to Main Event
              </label>
              <select
                value={assignedMainEventId}
                onChange={(e) => setAssignedMainEventId(e.target.value)}
                className="w-full rounded-lg text-sm bg-white border border-slate-200 text-brand-dark py-2 px-3 focus:outline-none focus:border-brand-teal"
              >
                {mainEvents.map((me) => (
                  <option key={me.id} value={me.id}>
                    {me.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button variant="outline" size="sm" onClick={() => setApprovingUser(null)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handleApprove}>
                Confirm Approval
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Reject Modal */}
      {rejectingUser && (
        <Modal
          isOpen={!!rejectingUser}
          onClose={() => setRejectingUser(null)}
          title="Reject Manager Application"
          subtitle={`Provide mandatory reason for denying ${rejectingUser.name}`}
          maxWidth="max-w-md"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Rejection Reason (Required)
              </label>
              <textarea
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="State reason why this application was not approved..."
                className="w-full rounded-xl text-sm bg-white border border-slate-200 text-brand-dark p-2.5 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button variant="outline" size="sm" onClick={() => setRejectingUser(null)}>
                Cancel
              </Button>
              <Button variant="danger" size="sm" onClick={handleReject}>
                Confirm Rejection
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
