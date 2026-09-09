import React from 'react';
import { useWallet } from '../context/WalletContext';
import {
  Wallet,
  ScanLine,
  QrCode,
  ArrowUpRight,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';

export const DualWalletWidget: React.FC = () => {
  const {
    balances,
    user,
    setIsScannerOpen,
    setIsRechargeQrModalOpen,
    setIsTransferModalOpen,
    triggerHapticFeedback,
  } = useWallet();

  const upiId = `${user.name.toLowerCase().replace(/\s+/g, '.')}@univault`;

  return (
    <div className="w-full bg-slate-900/90 rounded-3xl p-4 sm:p-5 border border-slate-800 shadow-xl relative overflow-hidden" id="univault-cash-widget">
      {/* Subtle ambient lighting */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-600/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-indigo-600/10 rounded-full blur-2xl pointer-events-none" />

      {/* Main Single UniVault Cash Card - Compact Layout */}
      <div className="relative z-10">
        {/* Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500/20 to-teal-500/30 text-emerald-400 flex items-center justify-center border border-emerald-500/30 shadow-inner shrink-0">
              <Wallet className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-black text-white tracking-tight truncate">
                  UniVault Cash
                </h3>
                <span className="flex items-center gap-1 text-[9px] font-bold text-emerald-300 bg-emerald-950/60 px-2 py-0.2 rounded-full border border-emerald-500/30 shrink-0">
                  <ShieldCheck className="w-2.5 h-2.5 text-emerald-400" /> Active
                </span>
              </div>
            </div>
          </div>

          {/* Quick UPI ID pill */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-950/80 border border-slate-800 text-[10px] font-mono-code text-slate-300 truncate max-w-[140px] sm:max-w-[180px]">
            <Smartphone className="w-3 h-3 text-emerald-400 shrink-0" />
            <span className="truncate">{upiId}</span>
          </div>
        </div>

        {/* Balance Display + Action Buttons */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-slate-950/60 rounded-2xl p-3.5 sm:p-4 border border-slate-800/80">
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Available Balance
            </span>
            <div className="text-2xl sm:text-3xl font-black text-white font-mono-code tracking-tight mt-0.5 truncate">
              ₹{(balances?.cash ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>

          {/* Action Buttons: Scan & Pay, Recharge via QR Code, and Send Money */}
          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            {/* Primary Action: Scan & Pay */}
            <button
              id="btn-scan-pay-univault"
              onClick={() => {
                triggerHapticFeedback();
                setIsScannerOpen(true);
              }}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 py-2.5 px-3 sm:px-4 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-md shadow-emerald-600/30 transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              <ScanLine className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Scan & Pay</span>
            </button>

            {/* Recharge via QR Code */}
            <button
              id="btn-recharge-qr-univault"
              onClick={() => {
                triggerHapticFeedback();
                setIsRechargeQrModalOpen(true);
              }}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 py-2.5 px-3 sm:px-3.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/30 transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Recharge QR</span>
            </button>

            {/* Send Money */}
            <button
              id="btn-send-money-univault"
              onClick={() => {
                triggerHapticFeedback();
                setIsTransferModalOpen(true);
              }}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 py-2.5 px-3 sm:px-3.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700/80 transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
              <span>Send Money</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
