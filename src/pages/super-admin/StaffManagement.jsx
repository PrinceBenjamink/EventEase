import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';
import { authService } from '../../services/authService';
import { getUsers } from '../../utils/storage';
import { ShieldCheck, Plus, ScanLine, Utensils, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';

export const StaffManagement = () => {
  const [users, setUsers] = useState(getUsers());
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    authService.getAllUsers().then(setUsers).catch(() => {});
  }, []);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    staffId: '',
    role: 'registration_staff',
    station: 'Main Gate Counter 1',
    phone: '',
    password: 'password123',
  });

  const staffList = users.filter(
    (u) => u.role === 'registration_staff' || u.role === 'food_staff'
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await authService.createStaffAccount({
        name: formData.name,
        email: formData.email,
        staffId: formData.staffId,
        role: formData.role,
        assignedGate: formData.role === 'registration_staff' ? formData.station : undefined,
        assignedStation: formData.role === 'food_staff' ? formData.station : undefined,
        phone: formData.phone,
        password: formData.password,
      });
      const refreshed = await authService.getAllUsers();
      setUsers(refreshed);
      toast.success(`Created staff account for ${formData.name}!`);
      setIsModalOpen(false);
    } catch (err) {
      toast.error(err.message || 'Failed to create staff');
    }
  };

  const handleToggleStatus = async (staffId) => {
    await authService.toggleStaffStatus(staffId);
    const refreshed = await authService.getAllUsers();
    setUsers(refreshed);
    toast.info('Staff account status toggled.');
  };

  const columns = [
    {
      header: 'Staff Member',
      key: 'name',
      render: (item) => (
        <div>
          <span className="font-bold text-brand-dark block text-sm">{item.name}</span>
          <span className="text-xs font-mono text-brand-teal">{item.staffId}</span>
          <span className="text-slate-400 text-xs ml-2">• {item.email}</span>
        </div>
      ),
    },
    {
      header: 'Assigned Role',
      key: 'role',
      render: (item) => (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${
            item.role === 'registration_staff'
              ? 'bg-blue-100 text-blue-800'
              : 'bg-amber-100 text-amber-800'
          }`}
        >
          {item.role === 'registration_staff' ? (
            <ScanLine className="w-3 h-3" />
          ) : (
            <Utensils className="w-3 h-3" />
          )}
          {item.role === 'registration_staff' ? 'Registration Staff' : 'Food Staff'}
        </span>
      ),
    },
    {
      header: 'Station / Counter',
      key: 'station',
      render: (item) => (
        <span className="text-xs font-medium text-slate-600">
          {item.assignedGate || item.assignedStation || 'General Counter'}
        </span>
      ),
    },
    {
      header: 'Account Status',
      key: 'status',
      render: (item) => (
        <span
          className={`text-xs font-bold uppercase px-2 py-0.5 rounded ${
            item.status === 'active'
              ? 'bg-emerald-100 text-emerald-800'
              : 'bg-slate-100 text-slate-500'
          }`}
        >
          {item.status || 'active'}
        </span>
      ),
    },
    {
      header: 'Action',
      key: 'action',
      className: 'text-right',
      cellClassName: 'text-right',
      render: (item) => (
        <button
          onClick={() => handleToggleStatus(item.id)}
          className="text-xs text-brand-teal font-semibold hover:underline"
        >
          {item.status === 'active' ? 'Deactivate' : 'Activate'}
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="College Staff Management"
        subtitle="Super Admin creates and configures Registration Staff (gate QR scanning) and Food Staff (lunch distribution)"
        actions={
          <Button variant="primary" size="md" icon={Plus} onClick={() => setIsModalOpen(true)}>
            Add Staff Account
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={staffList}
        emptyMessage="No staff accounts created yet."
      />

      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Create College Staff Account"
          subtitle="Provision a dedicated scanner login for college entry or food counters"
          maxWidth="max-w-md"
        >
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <Input
              label="Staff Full Name"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. S. Murugan"
            />

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Staff ID Code"
                required
                value={formData.staffId}
                onChange={(e) => setFormData({ ...formData, staffId: e.target.value })}
                placeholder="SECE-STF-01"
              />
              <Input
                label="College Email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="staff@sece.ac.in"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Assigned Operational Role
              </label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full rounded-lg text-sm bg-white border border-slate-200 text-brand-dark py-2 px-3 focus:outline-none focus:border-brand-teal"
              >
                <option value="registration_staff">Registration Staff (Campus Gate Entry Scanner)</option>
                <option value="food_staff">Food Staff (Cafeteria Lunch Counter Scanner)</option>
              </select>
            </div>

            <Input
              label="Assigned Gate / Counter Station"
              value={formData.station}
              onChange={(e) => setFormData({ ...formData, station: e.target.value })}
              placeholder="e.g. Main Gate 1 or Food Court Counter A"
            />

            <Input
              label="Contact Phone"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+91 97500 00000"
            />

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button variant="outline" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit">
                Create Staff Account
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
