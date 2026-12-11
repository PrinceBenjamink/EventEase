import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/common/DataTable';
import { SearchBar } from '../../components/common/SearchBar';
import { Button } from '../../components/common/Button';
import { Download, Utensils } from 'lucide-react';
import { toast } from 'sonner';

export const FoodDistributionHistory = () => {
  const { foodLogs } = useSelector((state) => state.registrations);
  const [search, setSearch] = useState('');

  const filteredLogs = foodLogs.filter((log) => {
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
    toast.success('Food Distribution Log exported as CSV!');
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
      header: 'Distribution Time',
      key: 'timestamp',
      render: (item) => (
        <span className="text-xs text-slate-500 font-mono">{item.timestamp}</span>
      ),
    },
    {
      header: 'Distributed By',
      key: 'staffName',
      render: (item) => (
        <span className="text-xs font-medium text-slate-700">{item.staffName}</span>
      ),
    },
    {
      header: 'Status',
      key: 'status',
      render: (item) => (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800">
          {item.status}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Food Distribution Logs"
        subtitle="Audit log of all student lunch box distributions recorded at campus cafeteria counters"
        actions={
          <Button variant="outline" size="sm" icon={Download} onClick={handleExport}>
            Export Food Log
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
        emptyMessage="No food distribution logs recorded yet."
      />
    </div>
  );
};
