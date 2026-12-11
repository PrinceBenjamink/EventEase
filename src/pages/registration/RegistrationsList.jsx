import React, { useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { PageHeader } from '../../components/common/PageHeader';
import { SearchBar } from '../../components/common/SearchBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DataTable } from '../../components/common/DataTable';
import { Pagination } from '../../components/common/Pagination';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { QRTicket } from '../../components/common/QRTicket';
import {
  Download,
  QrCode,
  CheckCircle2,
  Clock,
  Filter,
  Users,
  Layers,
  Utensils,
  Ticket,
} from 'lucide-react';
import { toast } from 'sonner';

export const RegistrationsList = () => {
  const regState = useSelector((state) => state.registrations);
  const eventsState = useSelector((state) => state.events);

  const mainRegistrations = regState?.mainRegistrations || [];
  const subRegistrations = regState?.subRegistrations || [];
  const mainEvents = eventsState?.mainEvents || [];
  const subEvents = eventsState?.subEvents || [];

  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'main' | 'sub'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEventId, setSelectedEventId] = useState('all');
  const [selectedAttendanceStatus, setSelectedAttendanceStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [viewTicket, setViewTicket] = useState(null);
  const pageSize = 8;

  // Normalized unified records
  const allRecords = useMemo(() => {
    const mainList = mainRegistrations.map((r) => ({
      ...r,
      kind: 'main',
      ticketId: r.entryTicketId || r.ticketId,
      eventTitle: r.mainEventName || 'INFERNO 2027 – Main Fest',
      eventId: r.mainEventId,
      venueName: 'Sri Eshwar Main Campus & Dining Arena',
      eventDate: '2027-02-18 to 2027-02-20',
      attendanceStatus: r.entryStatus === 'entered' ? 'present' : 'not_marked',
      checkedInAt: r.entryTimestamp,
      qrBadge: 'QR-1: Gate Pass',
    }));

    const subList = subRegistrations.map((r) => ({
      ...r,
      kind: 'sub',
      ticketId: r.ticketId,
      eventTitle: r.subEventName,
      eventId: r.subEventId,
      venueName: r.venueName || 'Designated Campus Venue',
      eventDate: r.eventDate,
      attendanceStatus: r.attendanceStatus || 'not_marked',
      checkedInAt: r.attendedAt,
      qrBadge: 'QR-2: Sub-event',
    }));

    if (activeTab === 'main') return mainList;
    if (activeTab === 'sub') return subList;
    return [...mainList, ...subList];
  }, [mainRegistrations, subRegistrations, activeTab]);

  const filteredData = useMemo(() => {
    return allRecords.filter((reg) => {
      if (selectedEventId !== 'all' && reg.eventId !== selectedEventId) return false;
      if (selectedAttendanceStatus !== 'all' && reg.attendanceStatus !== selectedAttendanceStatus) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          reg.studentName?.toLowerCase().includes(q) ||
          reg.registerNumber?.toLowerCase().includes(q) ||
          reg.department?.toLowerCase().includes(q) ||
          reg.email?.toLowerCase().includes(q) ||
          reg.eventTitle?.toLowerCase().includes(q) ||
          reg.ticketId?.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [allRecords, selectedEventId, selectedAttendanceStatus, searchQuery]);

  const totalPages = Math.ceil(filteredData.length / pageSize) || 1;
  const paginatedData = filteredData.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // CSV Export functionality
  const handleExportCSV = () => {
    if (filteredData.length === 0) {
      toast.error('No registration records to export.');
      return;
    }

    const headers = [
      'Record ID',
      'QR Type',
      'Ticket ID',
      'Student Name',
      'Register Number',
      'Department',
      'Email',
      'Event Title',
      'Event Date',
      'Venue',
      'Entry / Attendance Status',
      'Food Token Status',
      'Checked-In Time',
    ];

    const rows = filteredData.map((r) => [
      r.id,
      r.qrBadge,
      r.ticketId,
      `"${r.studentName}"`,
      r.registerNumber,
      `"${r.department}"`,
      r.email,
      `"${r.eventTitle}"`,
      r.eventDate,
      `"${r.venueName}"`,
      r.attendanceStatus === 'present' ? 'Entered / Present' : 'Not Entered',
      r.foodStatus ? (r.foodStatus === 'collected' ? 'Collected' : 'Eligible') : 'N/A',
      r.checkedInAt || 'N/A',
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `SECE_EventEase_Registrations_${new Date().toISOString().split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success(`Exported ${filteredData.length} registration records to CSV!`);
  };

  const columns = [
    {
      header: 'Ticket & Student',
      key: 'studentName',
      render: (item) => (
        <div>
          <div className="flex items-center gap-1.5 mb-0.5">
            <span
              className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                item.kind === 'main'
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  : 'bg-purple-100 text-purple-800 border border-purple-200'
              }`}
            >
              {item.qrBadge}
            </span>
          </div>
          <span className="font-bold text-brand-dark block text-sm">
            {item.studentName}
          </span>
          <span className="font-mono text-xs font-semibold text-brand-teal">
            {item.ticketId}
          </span>
          <span className="text-slate-400 text-xs ml-1.5">
            • {item.registerNumber}
          </span>
        </div>
      ),
    },
    {
      header: 'Department & Email',
      key: 'department',
      render: (item) => (
        <div className="text-xs">
          <span className="font-semibold text-brand-dark block">
            {item.department}
          </span>
          <span className="text-slate-400">{item.email}</span>
        </div>
      ),
    },
    {
      header: 'Event & Venue',
      key: 'eventTitle',
      render: (item) => (
        <div className="text-xs max-w-xs">
          <span className="font-semibold text-brand-dark block truncate">
            {item.eventTitle}
          </span>
          <span className="text-slate-500 block truncate">{item.venueName}</span>
          <span className="text-slate-400 text-[11px] block">{item.eventDate}</span>
        </div>
      ),
    },
    {
      header: 'Gate / Attendance',
      key: 'attendanceStatus',
      render: (item) => (
        <div>
          <StatusBadge status={item.attendanceStatus} />
          {item.checkedInAt && (
            <span className="text-[10px] text-slate-400 block mt-1 flex items-center gap-1">
              <Clock className="w-3 h-3 text-emerald-500" />
              {item.checkedInAt}
            </span>
          )}
        </div>
      ),
    },
    {
      header: 'Food Coupon',
      key: 'foodStatus',
      render: (item) => (
        item.kind === 'main' ? (
          <div>
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${
                item.foodStatus === 'collected'
                  ? 'bg-slate-100 text-slate-600'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              <Utensils className="w-3 h-3" />
              {item.foodStatus === 'collected' ? 'Collected' : 'Eligible'}
            </span>
          </div>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        )
      ),
    },
    {
      header: 'Actions',
      key: 'actions',
      render: (item) => (
        <Button
          variant="outline"
          size="sm"
          icon={QrCode}
          onClick={() => setViewTicket(item)}
        >
          View QR
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="College Registrations & Participant Roster"
        subtitle="Manage attendee lists across Main Event Gate Passes (QR Type 1) and Sub-Event Competitions (QR Type 2)"
        actions={
          <Button
            variant="outline"
            size="md"
            icon={Download}
            onClick={handleExportCSV}
          >
            Export CSV
          </Button>
        }
      />

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-6 text-sm font-semibold">
        <button
          onClick={() => {
            setActiveTab('all');
            setCurrentPage(1);
          }}
          className={`pb-3 transition-colors relative flex items-center gap-2 ${
            activeTab === 'all'
              ? 'text-brand-teal border-b-2 border-brand-teal'
              : 'text-slate-500 hover:text-brand-dark'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>All Registrations ({mainRegistrations.length + subRegistrations.length})</span>
        </button>
        <button
          onClick={() => {
            setActiveTab('main');
            setCurrentPage(1);
          }}
          className={`pb-3 transition-colors relative flex items-center gap-2 ${
            activeTab === 'main'
              ? 'text-brand-teal border-b-2 border-brand-teal'
              : 'text-slate-500 hover:text-brand-dark'
          }`}
        >
          <Ticket className="w-4 h-4" />
          <span>Main Event Gate Passes ({mainRegistrations.length})</span>
        </button>
        <button
          onClick={() => {
            setActiveTab('sub');
            setCurrentPage(1);
          }}
          className={`pb-3 transition-colors relative flex items-center gap-2 ${
            activeTab === 'sub'
              ? 'text-brand-teal border-b-2 border-brand-teal'
              : 'text-slate-500 hover:text-brand-dark'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Sub-Event Tickets ({subRegistrations.length})</span>
        </button>
      </div>

      {/* Control and Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-subtle flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex-1 max-w-md">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by student, register #, ticket ID, or event..."
          />
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Filter by Event */}
          <select
            value={selectedEventId}
            onChange={(e) => {
              setSelectedEventId(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs font-semibold py-2 px-3 rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-none focus:border-brand-teal max-w-[200px] truncate"
          >
            <option value="all">All Events</option>
            {mainEvents.map((e) => (
              <option key={e.id} value={e.id}>
                Main: {e.name || e.title}
              </option>
            ))}
            {subEvents.map((e) => (
              <option key={e.id} value={e.id}>
                Sub: {e.name}
              </option>
            ))}
          </select>

          {/* Filter by Attendance */}
          <select
            value={selectedAttendanceStatus}
            onChange={(e) => {
              setSelectedAttendanceStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs font-semibold py-2 px-3 rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-none focus:border-brand-teal"
          >
            <option value="all">All Attendance</option>
            <option value="present">Present / Entered</option>
            <option value="not_marked">Not Checked In</option>
          </select>
        </div>
      </div>

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={paginatedData}
        emptyMessage="No registrations found matching your filter criteria."
      />

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      {/* QR Ticket View Modal */}
      {viewTicket && (
        <Modal
          isOpen={!!viewTicket}
          onClose={() => setViewTicket(null)}
          title={viewTicket.kind === 'main' ? 'Main Event Entry Pass (QR Type 1)' : 'Sub-Event Competition Ticket (QR Type 2)'}
          subtitle={`SECE Digital Access Pass — ${viewTicket.ticketId}`}
          maxWidth="max-w-md"
        >
          <QRTicket registration={viewTicket} />
        </Modal>
      )}
    </div>
  );
};
