import React, { useState, useMemo } from 'react';
import { useBookings } from '../../hooks/useBookings';
import { useAuth } from '../../hooks/useAuth';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { SearchBar } from '../../components/common/SearchBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DataTable } from '../../components/common/DataTable';
import { Pagination } from '../../components/common/Pagination';
import { Button } from '../../components/common/Button';
import { RejectionModal } from '../../components/bookings/RejectionModal';
import { BookingDetailsModal } from '../../components/bookings/BookingDetailsModal';
import {
  Inbox,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  Check,
  X,
  Calendar,
  Building,
} from 'lucide-react';
import { toast } from 'sonner';

export const ApprovalDashboard = () => {
  const { user } = useAuth();
  const {
    allBookings,
    stats,
    handleApprove,
    handleReject,
    loading,
  } = useBookings();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const [selectedBookingForDetails, setSelectedBookingForDetails] = useState(null);
  const [selectedBookingForReject, setSelectedBookingForReject] = useState(null);

  const filteredBookings = useMemo(() => {
    return allBookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          b.eventName.toLowerCase().includes(q) ||
          b.requesterName.toLowerCase().includes(q) ||
          b.venueName.toLowerCase().includes(q) ||
          b.purpose.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [allBookings, statusFilter, searchQuery]);

  const totalPages = Math.ceil(filteredBookings.length / pageSize) || 1;
  const paginatedData = filteredBookings.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const onApproveClick = async (booking) => {
    try {
      await handleApprove(booking.id, user?.name || 'Faculty In-Charge');
    } catch (err) {
      // toast shown in hook
    }
  };

  const onConfirmReject = async (bookingId, reason) => {
    await handleReject(bookingId, reason, user?.name || 'Faculty In-Charge');
  };

  const columns = [
    {
      header: 'Event / Booking Name',
      key: 'eventName',
      render: (item) => (
        <div>
          <span className="font-bold text-brand-dark block text-sm">
            {item.eventName}
          </span>
          <span className="text-[11px] text-slate-400 font-mono">
            {item.id} • Req on {item.createdAt}
          </span>
        </div>
      ),
    },
    {
      header: 'Requester',
      key: 'requesterName',
      render: (item) => (
        <div>
          <span className="font-semibold text-brand-dark">{item.requesterName}</span>
          <span className="block text-[11px] text-slate-400 capitalize">
            {item.requesterRole}
          </span>
        </div>
      ),
    },
    {
      header: 'Venue',
      key: 'venueName',
      render: (item) => (
        <span className="font-medium text-xs text-brand-teal bg-brand-mint/40 px-2 py-0.5 rounded">
          {item.venueName}
        </span>
      ),
    },
    {
      header: 'Date & Time Slot',
      key: 'date',
      render: (item) => (
        <div className="text-xs">
          <span className="font-semibold text-brand-dark block">{item.date}</span>
          <span className="text-slate-500 font-mono">
            {item.startTime} - {item.endTime}
          </span>
        </div>
      ),
    },
    {
      header: 'Attendees',
      key: 'expectedAttendees',
      className: 'text-center',
      cellClassName: 'text-center',
      render: (item) => (
        <span className="text-xs font-bold text-brand-dark">
          {item.expectedAttendees}
        </span>
      ),
    },
    {
      header: 'Status',
      key: 'status',
      render: (item) => <StatusBadge status={item.status} />,
    },
    {
      header: 'Actions',
      key: 'actions',
      className: 'text-right',
      cellClassName: 'text-right',
      render: (item) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={() => setSelectedBookingForDetails(item)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-brand-dark hover:bg-slate-100 transition-colors"
            title="View Details"
          >
            <Eye className="w-4 h-4" />
          </button>

          {item.status === 'pending' && (
            <>
              <button
                onClick={() => onApproveClick(item)}
                className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors"
                title="Approve Request"
              >
                <Check className="w-4 h-4" />
              </button>
              <button
                onClick={() => setSelectedBookingForReject(item)}
                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors"
                title="Reject with Reason"
              >
                <X className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Venue Booking Approvals"
        subtitle="Review, approve, or reject campus venue reservations submitted by student clubs and faculty"
        badge={
          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
            {stats.pending} Action Required
          </span>
        }
      />

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Requests"
          value={stats.total}
          subtitle="All-time booking submissions"
          icon={Inbox}
          color="teal"
          onClick={() => setStatusFilter('all')}
        />
        <StatCard
          title="Pending Requests"
          value={stats.pending}
          subtitle="Awaiting coordinator review"
          icon={Clock}
          color="peach"
          onClick={() => setStatusFilter('pending')}
        />
        <StatCard
          title="Approved"
          value={stats.approved}
          subtitle="Confirmed reservations"
          icon={CheckCircle2}
          color="emerald"
          onClick={() => setStatusFilter('approved')}
        />
        <StatCard
          title="Rejected"
          value={stats.rejected}
          subtitle="Denied with stated reason"
          icon={XCircle}
          color="rose"
          onClick={() => setStatusFilter('rejected')}
        />
      </div>

      {/* Control bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-subtle flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex-1 max-w-md">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by event, requester, venue or purpose..."
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {[
            { key: 'all', label: 'All' },
            { key: 'pending', label: 'Pending' },
            { key: 'approved', label: 'Approved' },
            { key: 'rejected', label: 'Rejected' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => {
                setStatusFilter(tab.key);
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === tab.key
                  ? 'bg-brand-teal text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Approvals Data Table */}
      <DataTable
        columns={columns}
        data={paginatedData}
        emptyMessage="No booking requests found matching your current filter criteria."
      />

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      {/* Rejection Modal */}
      {selectedBookingForReject && (
        <RejectionModal
          isOpen={!!selectedBookingForReject}
          onClose={() => setSelectedBookingForReject(null)}
          booking={selectedBookingForReject}
          onConfirmReject={onConfirmReject}
        />
      )}

      {/* Details Modal */}
      {selectedBookingForDetails && (
        <BookingDetailsModal
          isOpen={!!selectedBookingForDetails}
          onClose={() => setSelectedBookingForDetails(null)}
          booking={selectedBookingForDetails}
          onApprove={onApproveClick}
          onReject={(b) => setSelectedBookingForReject(b)}
        />
      )}
    </div>
  );
};
