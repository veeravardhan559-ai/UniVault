import React from 'react';
import { useWallet } from '../context/WalletContext';
import { QrCode, ScanLine, ArrowLeftRight, Users2, Sparkles, Smartphone } from 'lucide-react';

export const QuickActions: React.FC = () => {
  const {
    setIsScannerOpen,
    setIsShowQrOpen,
    setIsRechargeQrModalOpen,
    setIsTransferModalOpen,
    setIsSplitBillModalOpen,
    triggerHapticFeedback,
  } = useWallet();

  const actions = [
    {
      id: 'scan-pay',
      label: 'Scan & Pay',
      subtext: 'Camera & QR',
      icon: ScanLine,
      color: 'from-emerald-500 to-emerald-700',
      shadow: 'shadow-emerald-500/25',
      badge: 'POS',
      onClick: () => {
        triggerHapticFeedback();
        setIsScannerOpen(true);
      },
    },
    {
      id: 'recharge-qr',
      label: 'QR Recharge',
      subtext: 'UPI Wallet Top-Up',
      icon: QrCode,
      color: 'from-indigo-500 to-indigo-700',
      shadow: 'shadow-indigo-500/25',
      badge: 'Instant ₹',
      onClick: () => {
        triggerHapticFeedback();
        setIsRechargeQrModalOpen(true);
      },
    },
    {
      id: 'transfer',
      label: 'Send Money',
      subtext: 'P2P Classmate',
      icon: ArrowLeftRight,
      color: 'from-blue-500 to-blue-700',
      shadow: 'shadow-blue-500/25',
      badge: 'Zero Fee',
      onClick: () => {
        triggerHapticFeedback();
        setIsTransferModalOpen(true);
      },
    },
    {
      id: 'split-bill',
      label: 'Split Bill',
      subtext: 'Group Share',
      icon: Users2,
      color: 'from-purple-500 to-purple-700',
      shadow: 'shadow-purple-500/25',
      badge: 'Roommates',
      onClick: () => {
        triggerHapticFeedback();
        setIsSplitBillModalOpen(true);
      },
    },
  ];

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3 px-1">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Instant Campus Actions
        </h3>
        <span className="text-[11px] text-emerald-400 font-medium flex items-center gap-1">
          <Sparkles className="w-3 h-3" /> One-Tap FinTech
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.id}
              onClick={action.onClick}
              className="relative group flex flex-col items-center justify-center p-4 rounded-2xl bg-slate-900/80 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-center transition-all duration-200 active:scale-95 shadow-md hover:shadow-xl cursor-pointer"
            >
              {action.badge && (
                <span className="absolute top-2.5 right-2.5 text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700/60 uppercase">
                  {action.badge}
                </span>
              )}

              {/* Round action button with gradient & shadow */}
              <div
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-tr ${action.color} text-white flex items-center justify-center mb-2.5 shadow-lg ${action.shadow} group-hover:scale-105 transition-transform`}
              >
                <Icon className="w-6 h-6 stroke-[2.2]" />
              </div>

              <span className="text-xs sm:text-sm font-bold text-white tracking-tight truncate max-w-full">
                {action.label}
              </span>
              <span className="text-[10px] text-slate-400 font-medium mt-0.5 truncate max-w-full">
                {action.subtext}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
