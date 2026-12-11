import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../../hooks/useAuth';
import { PageHeader } from '../../components/common/PageHeader';
import { Button } from '../../components/common/Button';
import {
  Ticket,
  Calendar,
  MapPin,
  User,
  Hash,
  Download,
  Printer,
  CheckCircle2,
  Utensils,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';

export const StudentQRTickets = () => {
  const { user } = useAuth();
  const { mainRegistrations, subRegistrations } = useSelector((state) => state.registrations);

  const [activeTab, setActiveTab] = useState('all');

  // Filter registrations for current student
  const studentMainRegs = mainRegistrations.filter(
    (r) => r.studentId === user?.id && r.registrationStatus === 'confirmed'
  );
  const studentSubRegs = subRegistrations.filter(
    (r) => r.studentId === user?.id && r.registrationStatus === 'confirmed'
  );

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = (ticketCode) => {
    toast.success(`Ticket pass #${ticketCode} downloaded!`);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <PageHeader
        title="My Digital QR Event Passes"
        subtitle="Access your college Gate Entry pass, Free Lunch verification token, and individual competition tickets"
        actions={
          <Button variant="outline" size="sm" icon={Printer} onClick={handlePrint}>
            Print Tickets
          </Button>
        }
      />

      {/* Tabs to toggle between Main Event Passes and Sub-event Tickets */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        {[
          { key: 'all', label: `All Passes (${studentMainRegs.length + studentSubRegs.length})` },
          { key: 'main', label: `Main Event Entry Passes (${studentMainRegs.length})` },
          { key: 'sub', label: `Sub-Event Competition Tickets (${studentSubRegs.length})` },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              activeTab === tab.key
                ? 'bg-brand-teal text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* SECTION A: Main Event Entry QRs (QR Type 1) */}
        {(activeTab === 'all' || activeTab === 'main') &&
          studentMainRegs.map((mreg) => (
            <div
              key={mreg.id}
              className="bg-white rounded-3xl border-2 border-brand-teal/40 overflow-hidden shadow-card flex flex-col justify-between"
            >
              {/* Type 1 Header: Teal Theme */}
              <div className="bg-brand-teal p-5 text-white">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold tracking-widest uppercase bg-white/20 px-2.5 py-0.5 rounded-md text-brand-peach">
                    QR TYPE 1 — MAIN EVENT ENTRY PASS
                  </span>
                  <span className="text-xs font-bold bg-brand-mint text-brand-teal px-2 py-0.5 rounded">
                    SECE 2027
                  </span>
                </div>
                <h3 className="text-lg font-bold mt-2 leading-snug">
                  {mreg.mainEventName}
                </h3>
                <div className="mt-2 flex items-center gap-3 text-xs text-brand-mint flex-wrap">
                  <span className="flex items-center gap-1 font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5 text-brand-peach" />
                    Gate Entry Access
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 font-semibold">
                    <Utensils className="w-3.5 h-3.5 text-brand-peach" />
                    Free Lunch Eligible
                  </span>
                </div>
              </div>

              {/* Notches for boarding pass look */}
              <div className="relative h-4 bg-slate-50 flex items-center justify-between px-3">
                <div className="w-4 h-8 bg-brand-dark/40 rounded-r-full -ml-5 shadow-inner" />
                <div className="border-b-2 border-dashed border-slate-300 w-full mx-2" />
                <div className="w-4 h-8 bg-brand-dark/40 rounded-l-full -mr-5 shadow-inner" />
              </div>

              {/* Body */}
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block font-medium">Attendee Name</span>
                    <span className="font-bold text-brand-dark flex items-center gap-1 mt-0.5">
                      <User className="w-3.5 h-3.5 text-brand-teal" />
                      {mreg.studentName}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Register Number</span>
                    <span className="font-bold text-brand-dark flex items-center gap-1 mt-0.5">
                      <Hash className="w-3.5 h-3.5 text-brand-teal" />
                      {mreg.registerNumber}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-400 block font-medium">College Department</span>
                    <span className="font-semibold text-brand-dark">{mreg.department}</span>
                  </div>
                </div>

                {/* QR Code */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col items-center justify-center">
                  <div className="p-2.5 bg-white rounded-xl shadow-sm border border-slate-200">
                    <QRCodeSVG
                      value={mreg.entryTicketId}
                      size={150}
                      level="H"
                      fgColor="#116466"
                      includeMargin={false}
                    />
                  </div>
                  <div className="mt-3 text-center">
                    <span className="font-mono text-xs font-bold text-brand-teal px-3 py-1 bg-brand-mint rounded-md">
                      {mreg.entryTicketId}
                    </span>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Scanned by Registration Staff at gate and Food Staff at lunch counter
                    </p>
                  </div>
                </div>

                {/* Entry & Food Status Badges */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className={`p-2.5 rounded-xl border text-center ${
                    mreg.entryStatus === 'entered' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}>
                    <span className="text-[10px] uppercase font-bold block">Gate Entry</span>
                    <span className="font-bold">{mreg.entryStatus === 'entered' ? 'Verified In' : 'Not Scanned'}</span>
                  </div>
                  <div className={`p-2.5 rounded-xl border text-center ${
                    mreg.foodStatus === 'collected' ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  }`}>
                    <span className="text-[10px] uppercase font-bold block">Lunch Box</span>
                    <span className="font-bold">{mreg.foodStatus === 'collected' ? 'Collected' : 'Eligible'}</span>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                <Button variant="outline" size="sm" icon={Printer} onClick={handlePrint} className="flex-1">
                  Print
                </Button>
                <Button variant="primary" size="sm" icon={Download} onClick={() => handleDownload(mreg.entryTicketId)} className="flex-1">
                  Download
                </Button>
              </div>
            </div>
          ))}

        {/* SECTION B: Sub-event Competition Tickets (QR Type 2) */}
        {(activeTab === 'all' || activeTab === 'sub') &&
          studentSubRegs.map((sreg) => (
            <div
              key={sreg.id}
              className="bg-white rounded-3xl border-2 border-purple-300 overflow-hidden shadow-card flex flex-col justify-between"
            >
              {/* Type 2 Header: Purple Theme */}
              <div className="bg-purple-800 p-5 text-white">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold tracking-widest uppercase bg-white/20 px-2.5 py-0.5 rounded-md text-amber-300">
                    QR TYPE 2 — SUB-EVENT COMPETITION TICKET
                  </span>
                  <span className="text-xs font-bold bg-purple-200 text-purple-900 px-2 py-0.5 rounded">
                    Contest Pass
                  </span>
                </div>
                <h3 className="text-lg font-bold mt-2 leading-snug">
                  {sreg.subEventName}
                </h3>
                <p className="text-xs text-purple-200 mt-1">
                  Venue: {sreg.venueName} • {sreg.eventDate}
                </p>
              </div>

              <div className="relative h-4 bg-slate-50 flex items-center justify-between px-3">
                <div className="w-4 h-8 bg-brand-dark/40 rounded-r-full -ml-5 shadow-inner" />
                <div className="border-b-2 border-dashed border-slate-300 w-full mx-2" />
                <div className="w-4 h-8 bg-brand-dark/40 rounded-l-full -mr-5 shadow-inner" />
              </div>

              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block font-medium">Participant</span>
                    <span className="font-bold text-brand-dark flex items-center gap-1 mt-0.5">
                      <User className="w-3.5 h-3.5 text-purple-700" />
                      {sreg.studentName}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Register Number</span>
                    <span className="font-bold text-brand-dark flex items-center gap-1 mt-0.5">
                      <Hash className="w-3.5 h-3.5 text-purple-700" />
                      {sreg.registerNumber}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-400 block font-medium">Department</span>
                    <span className="font-semibold text-brand-dark">{sreg.department}</span>
                  </div>
                </div>

                {/* QR Code */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col items-center justify-center">
                  <div className="p-2.5 bg-white rounded-xl shadow-sm border border-slate-200">
                    <QRCodeSVG
                      value={sreg.ticketId}
                      size={150}
                      level="H"
                      fgColor="#581c87"
                      includeMargin={false}
                    />
                  </div>
                  <div className="mt-3 text-center">
                    <span className="font-mono text-xs font-bold text-purple-800 px-3 py-1 bg-purple-100 rounded-md">
                      {sreg.ticketId}
                    </span>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Scanned by Event Manager at the sub-event venue desk
                    </p>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl border text-center text-xs bg-slate-50 border-slate-200">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Attendance Status</span>
                  <span className={`font-bold ${sreg.attendanceStatus === 'present' ? 'text-emerald-700' : 'text-slate-700'}`}>
                    {sreg.attendanceStatus === 'present' ? 'Present (Checked-In)' : 'Not Marked Yet'}
                  </span>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                <Button variant="outline" size="sm" icon={Printer} onClick={handlePrint} className="flex-1">
                  Print
                </Button>
                <Button variant="primary" size="sm" icon={Download} onClick={() => handleDownload(sreg.ticketId)} className="flex-1 bg-purple-700 hover:bg-purple-800">
                  Download
                </Button>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
};
