import React, { useState } from 'react';
import { useWallet } from '../context/WalletContext';
import {
  Utensils,
  Printer,
  Shirt,
  ArrowLeftRight,
  PlusCircle,
  BookOpen,
  Search,
  FileText,
  ChevronRight,
  ArrowDownLeft,
  ArrowUpRight,
  GraduationCap,
  Building2,
  Bus,
  Pill,
  HeartPulse,
} from 'lucide-react';
import { Transaction, TransactionCategory } from '../types';

type ActivityFilter = 'All' | 'Tuition' | 'Hostel' | 'Transportation' | 'Medicine' | 'Food' | 'Printing' | 'Laundry' | 'Transfers';

export const RecentActivity: React.FC = () => {
  const { transactions, setSelectedReceiptTx, studentCategory } = useWallet();
  const [activeFilter, setActiveFilter] = useState<ActivityFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const isHosteler = studentCategory === 'hosteler';

  const filterTabs: { label: string; value: ActivityFilter }[] = [
    { label: 'All', value: 'All' },
    { label: '🎓 Tuition Fee', value: 'Tuition' },
    ...(isHosteler
      ? [{ label: '🏢 Hostel Fee', value: 'Hostel' as ActivityFilter }]
      : [{ label: '🚌 Transportation', value: 'Transportation' as ActivityFilter }]),
    { label: '💊 Medicines', value: 'Medicine' },
    { label: 'Dining', value: 'Food' },
    { label: 'Printing', value: 'Printing' },
    { label: 'Laundry', value: 'Laundry' },
    { label: 'Transfers', value: 'Transfers' },
  ];

  const filteredTransactions = transactions.filter((tx) => {
    const matchesFilter =
      activeFilter === 'All'
        ? true
        : activeFilter === 'Tuition'
        ? tx.category === 'Tuition'
        : activeFilter === 'Hostel'
        ? tx.category === 'Hostel'
        : activeFilter === 'Transportation'
        ? tx.category === 'Transportation'
        : activeFilter === 'Medicine'
        ? tx.category === 'Medicine'
        : activeFilter === 'Food'
        ? tx.category === 'Food'
        : activeFilter === 'Printing'
        ? tx.category === 'Printing'
        : activeFilter === 'Laundry'
        ? tx.category === 'Laundry'
        : tx.category === 'Transfers' || tx.category === 'TopUp';

    const matchesSearch =
      tx.merchantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.receiptId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (tx.note && tx.note.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesFilter && matchesSearch;
  });

  const getCategoryIcon = (category: TransactionCategory) => {
    switch (category) {
      case 'Tuition':
        return <GraduationCap className="w-4 h-4 text-indigo-400" />;
      case 'Hostel':
        return <Building2 className="w-4 h-4 text-purple-400" />;
      case 'Transportation':
        return <Bus className="w-4 h-4 text-amber-400" />;
      case 'Medicine':
        return <Pill className="w-4 h-4 text-rose-400" />;
      case 'Food':
        return <Utensils className="w-4 h-4 text-amber-400" />;
      case 'Printing':
        return <Printer className="w-4 h-4 text-indigo-400" />;
      case 'Laundry':
        return <Shirt className="w-4 h-4 text-cyan-400" />;
      case 'Transfers':
        return <ArrowLeftRight className="w-4 h-4 text-purple-400" />;
      case 'TopUp':
        return <PlusCircle className="w-4 h-4 text-emerald-400" />;
      case 'Bookstore':
        return <BookOpen className="w-4 h-4 text-blue-400" />;
      default:
        return <FileText className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="w-full bg-slate-900/90 rounded-3xl p-5 sm:p-6 border border-slate-800 shadow-xl" id="recent-activity-section">
      {/* Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Audit Trail & Receipts
          </span>
          <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
            Recent Activity
          </h3>
        </div>

        {/* Search input */}
        <div className="relative min-w-[220px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search fees, medicine, merchant..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-slate-950/80 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none mb-4 border-b border-slate-800/80">
        {filterTabs.map((tab) => (
          <button
            key={tab.value}
            id={`activity-tab-${tab.value.toLowerCase()}`}
            onClick={() => setActiveFilter(tab.value)}
            className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeFilter === tab.value
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                : 'bg-slate-950/60 text-slate-400 hover:text-white hover:bg-slate-800/80'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Transaction List */}
      <div className="space-y-2.5">
        {filteredTransactions.length === 0 ? (
          <div className="text-center py-10 text-slate-500">
            <FileText className="w-8 h-8 mx-auto mb-2 opacity-40 text-slate-400" />
            <p className="text-xs">No transactions match your filter.</p>
          </div>
        ) : (
          filteredTransactions.map((tx) => {
            const isCredit = tx.type === 'credit';
            return (
              <div
                key={tx.id}
                id={`tx-row-${tx.id}`}
                onClick={() => setSelectedReceiptTx(tx)}
                className="group flex items-center justify-between p-3 sm:p-3.5 rounded-2xl bg-slate-950/50 hover:bg-slate-850/80 border border-slate-850 hover:border-slate-700/80 transition-all cursor-pointer"
              >
                {/* Left: Icon + Merchant info */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0 group-hover:border-slate-700 transition-colors">
                    {getCategoryIcon(tx.category)}
                    <span
                      className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold ${
                        isCredit
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {isCredit ? (
                        <ArrowDownLeft className="w-2.5 h-2.5 stroke-[3]" />
                      ) : (
                        <ArrowUpRight className="w-2.5 h-2.5 stroke-[3]" />
                      )}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs sm:text-sm font-bold text-white tracking-tight truncate group-hover:text-indigo-300 transition-colors">
                        {tx.merchantName}
                      </h4>
                      <span className="text-[10px] font-mono-code text-slate-500 hidden xs:inline">
                        {tx.receiptId}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                      <span className="truncate">{tx.location}</span>
                      <span>•</span>
                      <span className="shrink-0">{tx.timestamp}</span>
                    </div>
                  </div>
                </div>

                {/* Right: Amount & Wallet Source */}
                <div className="flex items-center gap-2.5 shrink-0 ml-3 text-right">
                  <div>
                    <div
                      className={`text-xs sm:text-sm font-bold font-mono-code ${
                        isCredit ? 'text-emerald-400' : 'text-slate-100'
                      }`}
                    >
                      {isCredit ? '+' : '-'}₹{(tx.amount ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                    <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                      {tx.category === 'Tuition' || tx.category === 'Hostel' || tx.category === 'Transportation'
                        ? 'Bursar Fee'
                        : tx.category === 'Medicine'
                        ? 'Health Care'
                        : tx.walletSource === 'cash'
                        ? 'UniVault Cash'
                        : 'Meal Credits'}
                    </span>
                  </div>

                  <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-slate-300 transition-colors" />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
