import React from 'react';
import { useWallet } from '../context/WalletContext';
import { Home, ScanLine, ReceiptText, Utensils, CreditCard, Pill } from 'lucide-react';

export const MobileDock: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    setIsScannerOpen,
    fees,
    urgentFeesCount,
    hasFeesDueWithin7Days,
    studentCategory,
    triggerHapticFeedback,
  } = useWallet();

  const isHosteler = studentCategory === 'hosteler';

  const pendingFeesCount = fees.filter((f) => {
    if (f.applicableTo === 'hosteler' && studentCategory !== 'hosteler') return false;
    if (f.applicableTo === 'day_scholar' && studentCategory !== 'day_scholar') return false;
    return f.status === 'pending' || f.status === 'overdue';
  }).length;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-slate-950/90 backdrop-blur-xl border-t border-slate-800/80 px-3 py-2 pb-safe">
      <div className="max-w-md mx-auto flex items-center justify-around">
        {/* Tab 1: Home (Wallet ID / Pass) */}
        <button
          onClick={() => {
            triggerHapticFeedback();
            setActiveTab('dashboard');
          }}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 transition-colors cursor-pointer ${
            activeTab === 'dashboard' ? 'text-indigo-400 font-bold' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px]">Home</span>
        </button>

        {/* Tab 2: Campus Fees */}
        <button
          onClick={() => {
            triggerHapticFeedback();
            setActiveTab('fees');
          }}
          className={`relative flex flex-col items-center gap-1 py-1 px-2.5 transition-colors cursor-pointer ${
            activeTab === 'fees' ? 'text-emerald-400 font-bold' : 'text-slate-400 hover:text-white'
          }`}
        >
          <div className="relative">
            <CreditCard className="w-5 h-5" />
            {hasFeesDueWithin7Days ? (
              <span className="absolute -top-1.5 -right-2 flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-rose-500 ring-2 ring-slate-950 items-center justify-center text-[8px] font-extrabold text-white">
                  {urgentFeesCount}
                </span>
              </span>
            ) : pendingFeesCount > 0 ? (
              <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-amber-400 ring-2 ring-slate-950" />
            ) : null}
          </div>
          <span className="text-[10px]">Fees</span>
        </button>

        {/* Center Floating Action Button: Scan & Pay */}
        <div className="-mt-6 flex flex-col items-center">
          <button
            onClick={() => {
              triggerHapticFeedback();
              setIsScannerOpen(true);
            }}
            className="w-12 h-12 rounded-full bg-gradient-to-tr from-emerald-500 to-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-500/40 ring-4 ring-slate-950 active:scale-95 transition-transform cursor-pointer"
            aria-label="Scan & Pay"
          >
            <ScanLine className="w-6 h-6 stroke-[2.5]" />
          </button>
          <span className="text-[9px] font-bold text-emerald-400 mt-0.5 uppercase tracking-wider">
            Pay
          </span>
        </div>

        {/* Tab 3: Canteens / Dining (or Medicine for Hosteler) */}
        <button
          onClick={() => {
            triggerHapticFeedback();
            setActiveTab('canteens');
          }}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 transition-colors cursor-pointer ${
            activeTab === 'canteens' || activeTab === 'library' || activeTab === 'cafes' || activeTab === 'merchants'
              ? 'text-amber-400 font-bold'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Utensils className="w-5 h-5" />
          <span className="text-[10px]">Dining</span>
        </button>

        {/* Tab 4 (LAST TAB): Transactions / History */}
        <button
          onClick={() => {
            triggerHapticFeedback();
            setActiveTab('transactions');
          }}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 transition-colors cursor-pointer ${
            activeTab === 'transactions' ? 'text-indigo-400 font-bold' : 'text-slate-400 hover:text-white'
          }`}
        >
          <ReceiptText className="w-5 h-5" />
          <span className="text-[10px]">History</span>
        </button>
      </div>
    </div>
  );
};
