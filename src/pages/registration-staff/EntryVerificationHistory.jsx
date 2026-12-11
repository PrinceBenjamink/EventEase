import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { SearchBar } from '../../components/common/SearchBar';
import { Button } from '../../components/common/Button';
import { Download, ScanLine } from 'lucide-react';
import { toast } from 'sonner';

export const EntryVerificationHistory = () => {
  const { entryLogs } = useSelector((state) => state.registrations);
  const [search, setSearch] = useState('');

  const filteredLogs = entryLogs.filter((log) => {
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        log.studentName.toLowerCase().includes(q) ||
        log.registerNumber.toLowerCase().includes(q) ||
        log.ticketId.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleExport = () => {
    toast.success('Gate Entry History exported as CSV!');
  };

  const columns = [
    {
      header: 'Ticket ID & Student',
      key: 'studentName',
      render: (item) => (
        <div>
          <span className="font-bold text-brand-dark block text-sm">{item.studentName}</span>
          <span className="font-mono text-xs font-semibold text-brand-teal">{item.ticketId}</span>
        </div>
      ),
    },
    {
      header: 'Register Number',
      key: 'registerNumber',
      render: (item) => (
        <span className="font-mono text-xs text-slate-700">{item.registerNumber}</span>
      ),
    },
    {
      header: 'Main Festival',
      key: 'mainEvent',
      render: (item) => (
        <span className="text-xs font-semibold text-brand-dark">{item.mainEvent}</span>
      ),
    },
    {
      header: 'Verification Time',
      key: 'timestamp',
      render: (item) => (
        <span className="text-xs text-slate-500 font-mono">{item.timestamp}</span>
      ),
    },
    {
      header: 'Staff Member',
      key: 'staffName',
      render: (item) => (
        <span className="text-xs font-medium text-slate-700">{item.staffName}</span>
      ),
    },
    {
      header: 'Status',
      key: 'status',
      render: (item) => (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800">
          {item.status}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gate Entry Verification History"
        subtitle="Real-time log of all students admitted through Sri Eshwar campus gate counters"
        actions={
          <Button variant="outline" size="sm" icon={Download} onClick={handleExport}>
            Export Log
          </Button>
        }
      />

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-subtle max-w-md">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search by student name, register #, or ticket..."
        />
      </div>

      <DataTable
        columns={columns}
        data={filteredLogs}
        emptyMessage="No gate entries recorded yet."
      />
    </div>
  );
};
