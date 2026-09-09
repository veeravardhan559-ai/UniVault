import React, { useState } from 'react';
import { useWallet } from '../context/WalletContext';
import {
  FileText,
  X,
  Download,
  Printer,
  CheckCircle2,
  ShieldCheck,
  Share2,
  Calendar,
  MapPin,
  Tag,
  CreditCard,
  Copy,
  Check,
} from 'lucide-react';

export const DigitalReceiptModal: React.FC = () => {
  const { selectedReceiptTx, setSelectedReceiptTx, user, addToast, triggerHapticFeedback } = useWallet();
  const [isCopied, setIsCopied] = useState(false);

  if (!selectedReceiptTx) return null;

  const handleCopyId = () => {
    triggerHapticFeedback();
    navigator.clipboard?.writeText(selectedReceiptTx.receiptId);
    setIsCopied(true);
    addToast('Receipt ID Copied', selectedReceiptTx.receiptId, 'info');
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handlePrintOrDownload = () => {
    triggerHapticFeedback();
    addToast('Receipt Downloaded', `Saved ${selectedReceiptTx.receiptId}.pdf to campus downloads`, 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        {/* Top Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">Digital Receipt</h3>
              <p className="text-[10px] text-slate-400 font-mono-code">{selectedReceiptTx.receiptId}</p>
            </div>
          </div>

          <button
            onClick={() => setSelectedReceiptTx(null)}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Paper Receipt Body */}
        <div className="p-6 bg-slate-950 flex flex-col items-center text-center relative">
          {/* Subtle watermark */}
          <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
            <ShieldCheck className="w-48 h-48 text-white" />
          </div>

          <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30 mb-3">
            <FileText className="w-6 h-6" />
          </div>

          <span className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">
            Apex State University • POS Network
          </span>
          <h4 className="text-base font-bold text-white mt-1">
            {selectedReceiptTx.merchantName}
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">{selectedReceiptTx.location}</p>

          {/* Amount Badge */}
          <div className="my-4 py-3 px-6 rounded-2xl bg-slate-900 border border-slate-800 w-full">
            <span className="text-[11px] text-slate-400 block uppercase tracking-wider">
              Amount Authorized
            </span>
            <div className="text-3xl font-black text-white font-mono-code mt-0.5">
              ₹{(selectedReceiptTx?.amount ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              SETTLED INSTANTLY
            </span>
          </div>

          {/* Line Item Details */}
          <div className="w-full space-y-2 text-xs text-left border-t border-b border-slate-800/80 py-3 mb-4">
            <div className="flex justify-between">
              <span className="text-slate-400">Student Name:</span>
              <span className="text-white font-medium">{user.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Student ID:</span>
              <span className="text-slate-300 font-mono-code">{user.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Wallet Charged:</span>
              <span className="text-indigo-400 font-semibold uppercase">
                {selectedReceiptTx.walletSource === 'cash' ? 'UniVault Cash' : 'Campus Meal Credits'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Timestamp:</span>
              <span className="text-slate-300">{selectedReceiptTx.timestamp}</span>
            </div>
            {selectedReceiptTx.note && (
              <div className="flex justify-between">
                <span className="text-slate-400">Transaction Note:</span>
                <span className="text-slate-300 italic text-right max-w-[180px] truncate">
                  {selectedReceiptTx.note}
                </span>
              </div>
            )}
          </div>

          {/* Simulated Barcode */}
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-[3px] h-9 bg-white px-3 py-1.5 rounded shadow">
              {Array.from({ length: 28 }).map((_, i) => (
                <div
                  key={i}
                  className={`h-full ${
                    i % 3 === 0
                      ? 'w-[3px] bg-slate-900'
                      : i % 2 === 0
                      ? 'w-[1px] bg-slate-900'
                      : 'w-[2px] bg-slate-800'
                  }`}
                />
              ))}
            </div>
            <span className="text-[10px] font-mono-code text-slate-500 mt-1">
              Auth Code: {selectedReceiptTx.receiptId}-OK
            </span>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2 w-full mt-5">
            <button
              onClick={handleCopyId}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 transition-colors"
            >
              {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{isCopied ? 'Copied' : 'Copy Ref'}</span>
            </button>

            <button
              onClick={handlePrintOrDownload}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/30 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
