import React, { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Calendar, MapPin, User, Hash, Download, Printer, CheckCircle } from 'lucide-react';
import { Button } from './Button';
import { toast } from 'sonner';

export const QRTicket = ({ registration, onDownload }) => {
  const ticketRef = useRef(null);

  if (!registration) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    toast.success(`Ticket #${registration.ticketId} saved to downloads!`);
    if (onDownload) onDownload();
  };

  return (
    <div className="max-w-md mx-auto">
      {/* Printable boarding pass design */}
      <div
        ref={ticketRef}
        className="bg-white rounded-2xl shadow-elevated border border-slate-200 overflow-hidden relative"
      >
        {/* Ticket Header */}
        <div className="bg-brand-teal p-5 text-white relative">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold tracking-widest uppercase bg-white/20 px-2 py-0.5 rounded text-white">
                Event Registration Pass
              </span>
              <h3 className="text-lg font-bold mt-1.5 leading-snug">
                {registration.eventTitle}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center font-bold text-sm">
              EE
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-brand-mint">
            <CheckCircle className="w-3.5 h-3.5 text-brand-peach" />
            <span>Registration Confirmed & Verified</span>
          </div>
        </div>

        {/* Notches for boarding pass look */}
        <div className="relative h-4 bg-slate-50 flex items-center justify-between px-3">
          <div className="w-4 h-8 bg-brand-dark/50 rounded-r-full -ml-5 shadow-inner" />
          <div className="border-b-2 border-dashed border-slate-300 w-full mx-2" />
          <div className="w-4 h-8 bg-brand-dark/50 rounded-l-full -mr-5 shadow-inner" />
        </div>

        {/* Ticket Content */}
        <div className="p-5 bg-white space-y-4">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-slate-400 block font-medium">Attendee Name</span>
              <span className="font-bold text-brand-dark flex items-center gap-1 mt-0.5">
                <User className="w-3.5 h-3.5 text-brand-teal" />
                {registration.studentName}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block font-medium">Register Number</span>
              <span className="font-bold text-brand-dark flex items-center gap-1 mt-0.5">
                <Hash className="w-3.5 h-3.5 text-brand-teal" />
                {registration.registerNumber}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block font-medium">Event Date</span>
              <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                {registration.eventDate}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block font-medium">Venue</span>
              <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5 truncate">
                <MapPin className="w-3.5 h-3.5 text-slate-500" />
                {registration.venueName}
              </span>
            </div>
          </div>

          {/* QR Code Presentation */}
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex flex-col items-center justify-center">
            <div className="p-2.5 bg-white rounded-xl shadow-sm border border-slate-200">
              <QRCodeSVG
                value={registration.ticketId}
                size={140}
                level="H"
                fgColor="#116466"
                includeMargin={false}
              />
            </div>
            <div className="mt-3 text-center">
              <span className="font-mono text-xs font-bold tracking-wider text-brand-teal px-2.5 py-1 bg-brand-mint/40 rounded-md">
                {registration.ticketId}
              </span>
              <p className="text-[11px] text-slate-400 mt-1.5">
                Present this QR ticket at the registration desk for check-in
              </p>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
          <Button
            variant="outline"
            size="sm"
            icon={Printer}
            onClick={handlePrint}
            className="flex-1"
          >
            Print
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={Download}
            onClick={handleDownload}
            className="flex-1"
          >
            Download Pass
          </Button>
        </div>
      </div>
    </div>
  );
};
