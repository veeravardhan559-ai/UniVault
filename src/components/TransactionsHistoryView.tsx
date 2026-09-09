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
  Filter,
  FileText,
  ChevronRight,
  ArrowDownLeft,
  ArrowUpRight,
  QrCode,
  Download,
  Calendar,
  Wallet,
  TrendingUp,
  TrendingDown,
  GraduationCap,
  Building2,
  Bus,
  Pill,
} from 'lucide-react';
import { Transaction, TransactionCategory } from '../types';

type CategoryFilter = 'All' | 'Tuition' | 'Hostel' | 'Transportation' | 'Medicine' | 'Food' | 'Printing' | 'Laundry' | 'Transfers' | 'TopUp' | 'Bookstore';
type TypeFilter = 'all' | 'debit' | 'credit';

export const TransactionsHistoryView: React.FC = () => {
  const {
    transactions,
    setSelectedReceiptTx,
    setIsTransferModalOpen,
    setIsRechargeQrModalOpen,
    triggerHapticFeedback,
    addToast,
  } = useWallet();

  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [selectedType, setSelectedType] = useState<TypeFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categoryOptions: { label: string; value: CategoryFilter; icon: React.ReactNode }[] = [
    { label: 'All Categories', value: 'All', icon: <FileText className="w-3.5 h-3.5" /> },
    { label: 'Tuition Fees', value: 'Tuition', icon: <GraduationCap className="w-3.5 h-3.5 text-indigo-400" /> },
    { label: 'Hostel & Mess', value: 'Hostel', icon: <Building2 className="w-3.5 h-3.5 text-purple-400" /> },
    { label: 'Transit & Bus', value: 'Transportation', icon: <Bus className="w-3.5 h-3.5 text-amber-400" /> },
    { label: 'Medicines & Health', value: 'Medicine', icon: <Pill className="w-3.5 h-3.5 text-rose-400" /> },
    { label: 'Food & Dining', value: 'Food', icon: <Utensils className="w-3.5 h-3.5 text-amber-400" /> },
    { label: 'Printing & Tech', value: 'Printing', icon: <Printer className="w-3.5 h-3.5 text-indigo-400" /> },
    { label: 'Dorm Laundry', value: 'Laundry', icon: <Shirt className="w-3.5 h-3.5 text-cyan-400" /> },
    { label: 'P2P Transfers', value: 'Transfers', icon: <ArrowLeftRight className="w-3.5 h-3.5 text-purple-400" /> },
    { label: 'Wallet Recharges', value: 'TopUp', icon: <PlusCircle className="w-3.5 h-3.5 text-emerald-400" /> },
    { label: 'Bookstore', value: 'Bookstore', icon: <BookOpen className="w-3.5 h-3.5 text-blue-400" /> },
  ];

  // Filtering transactions
  const filteredTransactions = transactions.filter((tx) => {
    const matchesCategory =
      selectedCategory === 'All' ? true : tx.category === selectedCategory;

    const matchesType =
      selectedType === 'all' ? true : tx.type === selectedType;

    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      tx.merchantName.toLowerCase().includes(query) ||
      tx.location.toLowerCase().includes(query) ||
      tx.receiptId.toLowerCase().includes(query) ||
      (tx.note && tx.note.toLowerCase().includes(query));

    return matchesCategory && matchesType && matchesSearch;
  });

  // Calculate totals
  const totalDebited = transactions
    .filter((tx) => tx.type === 'debit')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const totalCredited = transactions
    .filter((tx) => tx.type === 'credit')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const getCategoryBadge = (category: TransactionCategory) => {
    switch (category) {
      case 'Tuition':
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20">
            <GraduationCap className="w-3 h-3" /> Tuition
          </span>
        );
      case 'Hostel':
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded-full border border-purple-500/20">
            <Building2 className="w-3 h-3" /> Hostel
          </span>
        );
      case 'Transportation':
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
            <Bus className="w-3 h-3" /> Transit
          </span>
        );
      case 'Medicine':
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold text-rose-300 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">
            <Pill className="w-3 h-3" /> Medicine
          </span>
        );
      case 'Food':
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
            <Utensils className="w-3 h-3" /> Dining
          </span>
        );
      case 'Printing':
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20">
            <Printer className="w-3 h-3" /> Printing
          </span>
        );
      case 'Laundry':
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20">
            <Shirt className="w-3 h-3" /> Laundry
          </span>
        );
      case 'Transfers':
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-full border border-purple-500/20">
            <ArrowLeftRight className="w-3 h-3" /> Transfer
          </span>
        );
      case 'TopUp':
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
            <PlusCircle className="w-3 h-3" /> Recharge
          </span>
        );
      case 'Bookstore':
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/20">
            <BookOpen className="w-3 h-3" /> Bookstore
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full">
            <FileText className="w-3 h-3" /> Expense
          </span>
        );
    }
  };

  const handleExportStatement = () => {
    triggerHapticFeedback();
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      ['Receipt ID,Date,Merchant/Title,Category,Type,Amount (INR),Location']
        .concat(
          transactions.map(
            (t) =>
              `"${t.receiptId}","${t.timestamp}","${t.merchantName}","${t.category}","${t.type}","${t.amount}","${t.location}"`
          )
        )
        .join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `univault-statement-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast('Statement Exported', 'Downloaded complete transaction statement in CSV.', 'success');
  };

  return (
    <div className="w-full space-y-5 animate-in fade-in duration-200">
      {/* Top Banner & Metric Summary */}
      <div className="bg-slate-900/90 rounded-3xl p-5 sm:p-6 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Ledger & Audit Trail
              </span>
              <span className="text-[10px] font-bold font-mono-code px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                INR ₹ Unified
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-0.5">
              Transactions History
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Complete historical record of campus dining, printing, laundry, UPI recharges & transfers
            </p>
          </div>

          {/* Action buttons: New Transfer & Split Bill & Recharge */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                triggerHapticFeedback();
                setIsRechargeQrModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/30 transition-all cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Recharge via QR</span>
            </button>

            <button
              onClick={() => {
                triggerHapticFeedback();
                setIsTransferModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700/80 transition-all cursor-pointer"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-indigo-400" />
              <span>Send Money</span>
            </button>
          </div>
        </div>

        {/* Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5 pt-5 border-t border-slate-800/80">
          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Total Transactions
            </span>
            <div className="text-xl font-black text-white font-mono-code mt-0.5">
              {transactions.length} Records
            </div>
            <span className="text-[11px] text-indigo-400 font-medium">All time campus activity</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Total Expenses
              </span>
              <TrendingDown className="w-3.5 h-3.5 text-rose-400" />
            </div>
            <div className="text-xl font-black text-white font-mono-code mt-0.5">
              ₹{(totalDebited ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
            <span className="text-[11px] text-rose-400 font-medium">Dining, printing, retail & sent</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Total Deposits
              </span>
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-xl font-black text-emerald-400 font-mono-code mt-0.5">
              ₹{(totalCredited ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
            <span className="text-[11px] text-emerald-400 font-medium">UPI recharges & P2P received</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900/90 rounded-3xl p-5 border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search bar & Download Option */}
          <div className="flex items-center gap-2 flex-1">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                id="transactions-search-input"
                placeholder="Search by merchant, receipt ID (e.g. UV-84920), note, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl bg-slate-950/80 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Download Option Beside Search Bar */}
            <button
              id="btn-download-transactions-statement"
              onClick={handleExportStatement}
              className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-200 hover:text-white bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 transition-all cursor-pointer shrink-0 shadow-sm"
              title="Download Statement (CSV)"
            >
              <Download className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden sm:inline">Download</span>
            </button>
          </div>

          {/* Type Toggle: All / Debits / Credits */}
          <div className="flex items-center p-1 bg-slate-950/80 rounded-xl border border-slate-800 self-start md:self-auto shrink-0">
            <button
              onClick={() => {
                triggerHapticFeedback();
                setSelectedType('all');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedType === 'all'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              All Types
            </button>
            <button
              onClick={() => {
                triggerHapticFeedback();
                setSelectedType('debit');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedType === 'debit'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Spent (-)
            </button>
            <button
              onClick={() => {
                triggerHapticFeedback();
                setSelectedType('credit');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedType === 'credit'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Recharged (+)
            </button>
          </div>
        </div>

        {/* Specified Category Tabs */}
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 block">
            Filter by Specified Category:
          </label>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {categoryOptions.map((cat) => (
              <button
                key={cat.value}
                onClick={() => {
                  triggerHapticFeedback();
                  setSelectedCategory(cat.value);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat.value
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-950/60 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800/80'
                }`}
              >
                {cat.icon}
                <span>{cat.label}</span>
                {cat.value !== 'All' && (
                  <span className="text-[10px] font-mono-code px-1.5 py-0.2 rounded-full bg-black/30 text-slate-300">
                    {transactions.filter((t) => t.category === cat.value).length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Transaction Records List */}
      <div className="bg-slate-900/90 rounded-3xl p-5 border border-slate-800 shadow-xl">
        <div className="flex items-center justify-between mb-4 px-1">
          <span className="text-xs font-bold text-slate-300">
            Showing {filteredTransactions.length} of {transactions.length} transactions
          </span>
          {(selectedCategory !== 'All' || selectedType !== 'all' || searchQuery) && (
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSelectedType('all');
                setSearchQuery('');
              }}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm font-semibold text-white">No transactions found</p>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              No matching activity found for the selected category and search filters.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {filteredTransactions.map((tx) => (
              <div
                key={tx.id}
                onClick={() => {
                  triggerHapticFeedback();
                  setSelectedReceiptTx(tx);
                }}
                className="py-3.5 px-3 rounded-2xl hover:bg-slate-800/50 transition-colors flex items-center justify-between gap-3 cursor-pointer group"
              >
                {/* Left info & avatar */}
                <div className="flex items-center gap-3.5 min-w-0">
                  {tx.avatarUrl ? (
                    <img
                      src={tx.avatarUrl}
                      alt={tx.merchantName}
                      className="w-10 h-10 rounded-xl object-cover ring-1 ring-slate-700 shrink-0"
                    />
                  ) : (
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                        tx.type === 'credit'
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                          : 'bg-slate-800 border-slate-700 text-slate-300'
                      }`}
                    >
                      {tx.type === 'credit' ? (
                        <ArrowDownLeft className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <ArrowUpRight className="w-5 h-5 text-slate-400 group-hover:text-indigo-400" />
                      )}
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-xs sm:text-sm font-bold text-white group-hover:text-indigo-300 transition-colors truncate">
                        {tx.merchantName}
                      </p>
                      {getCategoryBadge(tx.category)}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-slate-400 mt-0.5">
                      <span>{tx.timestamp}</span>
                      <span>•</span>
                      <span className="truncate">{tx.location}</span>
                      <span className="hidden sm:inline">•</span>
                      <span className="hidden sm:inline font-mono-code text-slate-500">{tx.receiptId}</span>
                    </div>

                    {tx.note && (
                      <p className="text-[11px] text-indigo-300/80 truncate mt-0.5">
                        {tx.note}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right amount & receipt button */}
                <div className="flex items-center gap-3 shrink-0 text-right">
                  <div>
                    <span
                      className={`text-sm sm:text-base font-black font-mono-code ${
                        tx.type === 'credit' ? 'text-emerald-400' : 'text-slate-100'
                      }`}
                    >
                      {tx.type === 'credit' ? '+' : '-'}₹
                      {(tx.amount ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                    <span className="block text-[10px] text-slate-400 font-mono-code">
                      UniVault Cash
                    </span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerHapticFeedback();
                      setSelectedReceiptTx(tx);
                    }}
                    className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-700/80 transition-colors"
                    title="View e-Receipt"
                  >
                    <FileText className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
