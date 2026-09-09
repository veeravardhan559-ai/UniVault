import React, { useState, useMemo } from 'react';
import { useWallet } from '../context/WalletContext';
import {
  Wallet,
  ArrowUpRight,
  TrendingDown,
  TrendingUp,
  CreditCard,
  ShieldCheck,
  AlertTriangle,
  ReceiptText,
  PieChart,
  Sliders,
  Send,
  Download,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  MapPin,
  Sparkles,
  Smartphone,
  ExternalLink,
  ChevronRight,
  PlusCircle,
  Lock,
  Unlock,
  RefreshCw,
  Bell,
  Utensils,
  Printer,
  Shirt,
  BookOpen,
  ArrowDownLeft,
  User,
} from 'lucide-react';
import { Transaction, TransactionCategory } from '../types';

export const ParentDashboardView: React.FC = () => {
  const {
    user,
    parent,
    balances,
    transactions,
    activeTab,
    setActiveTab,
    setSelectedReceiptTx,
    sendParentAllowance,
    updateParentLimits,
    toggleCardFreeze,
    setUserRole,
    triggerHapticFeedback,
    addToast,
  } = useWallet();

  // Search & Filter state for transactions
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<'all' | 'debit' | 'credit'>('all');

  // Allowance Form state
  const [allowanceAmount, setAllowanceAmount] = useState<number>(1000);
  const [allowanceNote, setAllowanceNote] = useState('Monthly pocket money for mess & study supplies');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'NetBanking' | 'Card'>('UPI');
  const [isDepositing, setIsDepositing] = useState(false);

  // Spending limits form state
  const [tempDailyLimit, setTempDailyLimit] = useState(parent.dailySpendingLimit);
  const [tempAlertThreshold, setTempAlertThreshold] = useState(parent.lowBalanceAlertThreshold);
  const [smsAlerts, setSmsAlerts] = useState(parent.smsAlertsEnabled);

  // Financial Analysis computations
  const analytics = useMemo(() => {
    let totalDebit = 0;
    let totalCredit = 0;
    const categoryTotals: Record<TransactionCategory, number> = {
      Food: 0,
      Printing: 0,
      Laundry: 0,
      Bookstore: 0,
      Transfers: 0,
      TopUp: 0,
      Tuition: 0,
      Hostel: 0,
      Transportation: 0,
      Medicine: 0,
    };
    const categoryCounts: Record<TransactionCategory, number> = {
      Food: 0,
      Printing: 0,
      Laundry: 0,
      Bookstore: 0,
      Transfers: 0,
      TopUp: 0,
      Tuition: 0,
      Hostel: 0,
      Transportation: 0,
      Medicine: 0,
    };

    transactions.forEach((tx) => {
      if (tx.type === 'debit') {
        totalDebit += tx.amount;
        if (categoryTotals[tx.category] !== undefined) {
          categoryTotals[tx.category] += tx.amount;
          categoryCounts[tx.category] += 1;
        }
      } else {
        totalCredit += tx.amount;
      }
    });

    const categoryBreakdown = (
      [
        {
          key: 'Food',
          name: 'Food & Dining Halls',
          icon: Utensils,
          color: 'text-amber-400',
          bg: 'bg-amber-500/20',
          barColor: 'bg-amber-500',
        },
        {
          key: 'Bookstore',
          name: 'Bookstore & Courseware',
          icon: BookOpen,
          color: 'text-blue-400',
          bg: 'bg-blue-500/20',
          barColor: 'bg-blue-500',
        },
        {
          key: 'Printing',
          name: 'Print Labs & Station',
          icon: Printer,
          color: 'text-purple-400',
          bg: 'bg-purple-500/20',
          barColor: 'bg-purple-500',
        },
        {
          key: 'Laundry',
          name: 'Dormitory Laundry',
          icon: Shirt,
          color: 'text-emerald-400',
          bg: 'bg-emerald-500/20',
          barColor: 'bg-emerald-500',
        },
        {
          key: 'Transfers',
          name: 'Peer Transfers (P2P)',
          icon: ArrowUpRight,
          color: 'text-rose-400',
          bg: 'bg-rose-500/20',
          barColor: 'bg-rose-500',
        },
      ] as const
    ).map((cat) => {
      const amount = categoryTotals[cat.key] || 0;
      const percentage = totalDebit > 0 ? (amount / totalDebit) * 100 : 0;
      return {
        ...cat,
        amount,
        percentage,
        count: categoryCounts[cat.key] || 0,
      };
    });

    // Daily average based on ~14 active days
    const activeDays = 14;
    const dailyAverage = totalDebit > 0 ? Math.round(totalDebit / activeDays) : 0;

    return {
      totalDebit,
      totalCredit,
      categoryBreakdown,
      dailyAverage,
      transactionCount: transactions.length,
    };
  }, [transactions]);

  // Filtered transactions for the parent view
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      const matchesSearch =
        tx.merchantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tx.receiptId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (tx.note && tx.note.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory = selectedCategory === 'all' || tx.category === selectedCategory;
      const matchesType = selectedType === 'all' || tx.type === selectedType;

      return matchesSearch && matchesCategory && matchesType;
    });
  }, [transactions, searchQuery, selectedCategory, selectedType]);

  // Handle Parent Allowance Top-Up
  const handleSendAllowance = (e: React.FormEvent) => {
    e.preventDefault();
    if (allowanceAmount <= 0) {
      addToast('Invalid Amount', 'Please specify a valid allowance amount.', 'error');
      return;
    }

    setIsDepositing(true);
    setTimeout(() => {
      sendParentAllowance(allowanceAmount, allowanceNote);
      setIsDepositing(false);
      setActiveTab('parent_home');
    }, 600);
  };

  // Handle limits save
  const handleSaveLimits = (e: React.FormEvent) => {
    e.preventDefault();
    updateParentLimits({
      dailySpendingLimit: tempDailyLimit,
      lowBalanceAlertThreshold: tempAlertThreshold,
      smsAlertsEnabled: smsAlerts,
    });
  };

  // Export transactions CSV
  const handleExportCsv = () => {
    triggerHapticFeedback();
    const headers = ['ReceiptID', 'Merchant/Party', 'Category', 'Date/Time', 'Type', 'Amount (INR)', 'Location', 'Note'];
    const rows = transactions.map((t) => [
      t.receiptId,
      `"${t.merchantName}"`,
      t.category,
      `"${t.timestamp}"`,
      t.type.toUpperCase(),
      t.amount.toFixed(2),
      `"${t.location}"`,
      `"${t.note || ''}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Student_${user.id}_Statements_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast('Statement Downloaded', `Exported ${transactions.length} transactions for ${user.name} to CSV.`, 'success');
  };

  return (
    <div className="space-y-6">
      {/* Top Parent Header & Ward Association Bar */}
      <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/50 to-slate-900 border border-slate-800 shadow-xl backdrop-blur-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-indigo-700 text-white flex items-center justify-center shadow-lg shadow-indigo-600/30 ring-2 ring-white/10 shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  {parent.name}
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {parent.relationship} Parent
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5 flex-wrap">
                <span>Linked Wallet:</span>
                <strong className="text-slate-200">{user.name}</strong>
                <span className="text-slate-500">•</span>
                <span className="font-mono-code text-indigo-300">{user.id}</span>
                <span className="text-slate-500">•</span>
                <span className="text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live Sync Active
                </span>
              </p>
            </div>
          </div>

          {/* Quick Actions in Header */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                triggerHapticFeedback();
                setActiveTab('parent_allowance');
              }}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Send Allowance</span>
            </button>

            <button
              onClick={() => {
                triggerHapticFeedback();
                setUserRole('student');
                setActiveTab('dashboard');
                addToast('Role Switched', 'Switched to Student Portal view.', 'info');
              }}
              className="px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5"
              title="Switch to Student view to test student spend actions"
            >
              <User className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden sm:inline">Student View</span>
            </button>
          </div>
        </div>

        {/* Emergency Freeze Alert Banner */}
        {parent.instantFreeze && (
          <div className="mt-3 p-3 rounded-2xl bg-rose-950/80 border border-rose-700/80 flex items-center justify-between gap-3 animate-in fade-in">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <p className="text-xs text-rose-200">
                <strong>Student Card is currently FROZEN.</strong> POS transactions and peer transfers are temporarily locked.
              </p>
            </div>
            <button
              onClick={toggleCardFreeze}
              className="px-2.5 py-1 rounded-lg bg-rose-800 hover:bg-rose-700 text-white text-[11px] font-bold transition-colors shrink-0 cursor-pointer"
            >
              Unfreeze Now
            </button>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 1. PARENT HOME TAB: Child Overview, Balanced Amount & Used Amount Snapshot */}
      {/* ========================================================================= */}
      {activeTab === 'parent_home' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Main 2-Column Grid: Balanced Amount vs Used Amount Snapshot */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Card 1: Balanced Amount Card (Live UniVault Cash) */}
            <div className="p-6 rounded-3xl bg-gradient-to-br from-indigo-950/90 via-slate-900 to-slate-950 border border-indigo-700/50 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
              
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                    <Wallet className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Child Wallet Status
                    </span>
                    <h3 className="text-xs font-bold text-slate-200">Balanced Amount (Available)</h3>
                  </div>
                </div>
                <span className="text-[10px] font-bold font-mono-code px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Ready to Spend
                </span>
              </div>

              <div className="mb-4">
                <span className="text-xs text-slate-400 block font-medium">UniVault Cash Balance</span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl sm:text-4xl font-black font-mono-code text-white tracking-tight">
                    ₹{(balances?.cash ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                  <span className="text-xs font-bold text-emerald-400">INR</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5">
                  Available for {user.name}'s campus dining, book purchases, print labs, and dorm utilities.
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
                <div className="text-[11px] text-slate-400">
                  <span>Linked Card: </span>
                  <span className="font-mono-code text-slate-200">{user.nfcCardNumber}</span>
                </div>

                <button
                  onClick={() => {
                    triggerHapticFeedback();
                    setActiveTab('parent_allowance');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Top-up Wallet</span>
                </button>
              </div>
            </div>

            {/* Card 2: Used Amount Analysis Snapshot */}
            <div className="p-6 rounded-3xl bg-slate-900/95 border border-slate-800 shadow-xl backdrop-blur-md relative overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
                    <TrendingDown className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Expenditure Tracker
                    </span>
                    <h3 className="text-xs font-bold text-slate-200">Used Amount (Spent this Month)</h3>
                  </div>
                </div>
                <button
                  onClick={() => {
                    triggerHapticFeedback();
                    setActiveTab('parent_analytics');
                  }}
                  className="text-[11px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <span>Full Analysis</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="mb-4">
                <span className="text-xs text-slate-400 block font-medium">Total Spent by {user.name}</span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl sm:text-4xl font-black font-mono-code text-rose-400 tracking-tight">
                    ₹{(analytics?.totalDebit ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                  <span className="text-xs text-slate-400 font-mono-code">across {analytics.transactionCount} txns</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5 flex items-center gap-2">
                  <span>Daily Burn Rate:</span>
                  <strong className="text-white font-mono-code">₹{analytics.dailyAverage}/day</strong>
                  <span className="text-emerald-400 text-[10px]">(Within ₹{parent.dailySpendingLimit} cap)</span>
                </p>
              </div>

              {/* Quick Mini Category Progress Bars */}
              <div className="pt-3 border-t border-slate-800/80 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Top Categories</span>
                  <span>% of Used Amount</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden flex">
                  {analytics.categoryBreakdown.map((cat) => (
                    <div
                      key={cat.key}
                      style={{ width: `${cat.percentage}%` }}
                      className={`${cat.barColor} transition-all`}
                      title={`${cat.name}: ₹${cat.amount} (${cat.percentage.toFixed(1)}%)`}
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-amber-500" /> Dining
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-blue-500" /> Books
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-purple-500" /> Printing
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" /> Laundry
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Child Identity & Academic Status Summary Card */}
          <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl backdrop-blur-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-14 h-14 rounded-2xl object-cover ring-2 ring-indigo-500/60 shadow-md shrink-0"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-white tracking-tight">{user.name}</h3>
                    <span className="text-[10px] font-mono-code font-bold px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-700/50">
                      {user.id}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{user.department} • {user.academicYear}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1.5">
                    <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
                    <span>{user.campusAddress}</span>
                  </p>
                </div>
              </div>

              <div className="flex sm:flex-col items-end justify-between sm:justify-center border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-800">
                <span className="text-[11px] text-slate-400">Emergency Parent Contact</span>
                <span className="text-xs font-mono-code font-bold text-white mt-0.5">{parent.mobileNumber}</span>
                <span className="text-[10px] text-emerald-400 mt-0.5">SMS Notification Enabled</span>
              </div>
            </div>
          </div>

          {/* Quick Allowance Top-up Bar */}
          <div className="p-5 rounded-3xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-indigo-950/40 border border-emerald-800/40 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Send className="w-4 h-4 text-emerald-400" />
                  <span>Send Quick Allowance to {user.name}</span>
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Deposit funds directly into their UniVault Cash balance with zero convenience fees.
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {[500, 1000, 2000].map((amt) => (
                  <button
                    key={amt}
                    onClick={() => {
                      sendParentAllowance(amt, `Fast Allowance deposit of ₹${amt}`);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-emerald-600/30 text-emerald-300 hover:text-white border border-slate-700 hover:border-emerald-500/50 text-xs font-bold transition-all cursor-pointer"
                  >
                    + ₹{amt}
                  </button>
                ))}
                <button
                  onClick={() => {
                    triggerHapticFeedback();
                    setActiveTab('parent_allowance');
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md shadow-emerald-600/30 cursor-pointer"
                >
                  Custom Amount →
                </button>
              </div>
            </div>
          </div>

          {/* Recent Linked Transactions Preview */}
          <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ReceiptText className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-bold text-white">Recent Child Transactions</h3>
              </div>
              <button
                onClick={() => {
                  triggerHapticFeedback();
                  setActiveTab('parent_transactions');
                }}
                className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span>View All ({transactions.length})</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-slate-800/80">
              {transactions.slice(0, 4).map((tx) => (
                <div
                  key={tx.id}
                  onClick={() => {
                    triggerHapticFeedback();
                    setSelectedReceiptTx(tx);
                  }}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-slate-800/30 px-2 rounded-xl transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        tx.type === 'credit'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                      }`}
                    >
                      {tx.type === 'credit' ? (
                        <ArrowDownLeft className="w-4 h-4" />
                      ) : (
                        <Utensils className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate group-hover:text-indigo-300 transition-colors">
                        {tx.merchantName}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {tx.timestamp} • <span className="font-mono-code">{tx.receiptId}</span>
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`text-xs font-bold font-mono-code block ${
                        tx.type === 'credit' ? 'text-emerald-400' : 'text-slate-200'
                      }`}
                    >
                      {tx.type === 'credit' ? '+' : '-'} ₹{tx.amount.toFixed(2)}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">{tx.category}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. PARENT TRANSACTIONS TAB: Complete Linked History & Audit */}
      {/* ========================================================================= */}
      {activeTab === 'parent_transactions' && (
        <div className="space-y-5 animate-in fade-in duration-200">
          {/* Header with Statement Download */}
          <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <ReceiptText className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-bold text-white tracking-tight">
                  Child Transaction History
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Real-time audit log of all expenditures, meal hall visits, print charges, and wallet deposits for {user.name}.
              </p>
            </div>

            <button
              onClick={handleExportCsv}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition-colors flex items-center gap-2 cursor-pointer shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-indigo-400" />
              <span>Download CSV Statement</span>
            </button>
          </div>

          {/* Search & Category Filter Bar */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
            <div className="flex flex-col sm:flex-row items-center gap-3">
              {/* Search input */}
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by store, receipt ID (e.g. UV-84920), or item note..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Type toggle */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800 shrink-0 w-full sm:w-auto">
                <button
                  onClick={() => setSelectedType('all')}
                  className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    selectedType === 'all' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  All ({transactions.length})
                </button>
                <button
                  onClick={() => setSelectedType('debit')}
                  className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    selectedType === 'debit' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Spent (Debits)
                </button>
                <button
                  onClick={() => setSelectedType('credit')}
                  className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    selectedType === 'credit' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Deposits
                </button>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {['all', 'Food', 'Bookstore', 'Printing', 'Laundry', 'Transfers', 'TopUp'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium shrink-0 transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : 'bg-slate-950/60 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {cat === 'all' ? 'All Categories' : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Transactions List */}
          <div className="bg-slate-900/90 rounded-3xl border border-slate-800 shadow-xl divide-y divide-slate-800/80 overflow-hidden">
            {filteredTransactions.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                No transactions match the selected filters.
              </div>
            ) : (
              filteredTransactions.map((tx) => (
                <div
                  key={tx.id}
                  onClick={() => {
                    triggerHapticFeedback();
                    setSelectedReceiptTx(tx);
                  }}
                  className="p-4 flex items-center justify-between gap-4 hover:bg-slate-800/40 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                        tx.type === 'credit'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                      }`}
                    >
                      {tx.type === 'credit' ? (
                        <ArrowDownLeft className="w-5 h-5" />
                      ) : (
                        <Utensils className="w-5 h-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs sm:text-sm font-bold text-white group-hover:text-indigo-300 transition-colors truncate">
                          {tx.merchantName}
                        </span>
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 shrink-0">
                          {tx.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                        {tx.timestamp} • <span className="font-mono-code">{tx.receiptId}</span> • {tx.location}
                      </p>
                      {tx.note && (
                        <p className="text-[11px] text-indigo-300/80 italic mt-0.5 truncate">
                          "{tx.note}"
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`text-sm sm:text-base font-black font-mono-code block ${
                        tx.type === 'credit' ? 'text-emerald-400' : 'text-slate-100'
                      }`}
                    >
                      {tx.type === 'credit' ? '+' : '-'} ₹{(tx.amount ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                    <span className="text-[10px] text-indigo-400 group-hover:underline flex items-center justify-end gap-1 mt-0.5">
                      <span>View Receipt</span>
                      <ExternalLink className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. PARENT ANALYTICS TAB: In-depth Used Amount Analysis & Breakdown */}
      {/* ========================================================================= */}
      {activeTab === 'parent_analytics' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl">
            <div className="flex items-center gap-2.5">
              <PieChart className="w-5 h-5 text-indigo-400" />
              <div>
                <h3 className="text-base font-bold text-white tracking-tight">
                  Child Spend & Used Amount Analysis
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Detailed breakdown of where {user.name}'s campus funds are allocated.
                </p>
              </div>
            </div>
          </div>

          {/* Metric Highlights Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
              <span className="text-[11px] text-slate-400 block font-medium">Total Used Amount</span>
              <span className="text-xl sm:text-2xl font-black font-mono-code text-rose-400 mt-1 block">
                ₹{(analytics?.totalDebit ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
              <span className="text-[10px] text-slate-500 mt-1 block">Debits this semester</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
              <span className="text-[11px] text-slate-400 block font-medium">Current Balanced Amount</span>
              <span className="text-xl sm:text-2xl font-black font-mono-code text-emerald-400 mt-1 block">
                ₹{(balances?.cash ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
              <span className="text-[10px] text-emerald-400/80 mt-1 block">Available UniVault Cash</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
              <span className="text-[11px] text-slate-400 block font-medium">Average Daily Spend</span>
              <span className="text-xl sm:text-2xl font-black font-mono-code text-white mt-1 block">
                ₹{analytics.dailyAverage}
              </span>
              <span className="text-[10px] text-indigo-300 mt-1 block">Under ₹{parent.dailySpendingLimit} cap</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
              <span className="text-[11px] text-slate-400 block font-medium">Allowances Deposited</span>
              <span className="text-xl sm:text-2xl font-black font-mono-code text-indigo-300 mt-1 block">
                ₹{(analytics?.totalCredit ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
              <span className="text-[10px] text-slate-500 mt-1 block">Total parent & UPI recharges</span>
            </div>
          </div>

          {/* Category-by-Category Spend Analysis */}
          <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
            <h4 className="text-sm font-bold text-white tracking-tight">
              Used Amount Breakdown by Category
            </h4>

            <div className="space-y-4">
              {analytics.categoryBreakdown.map((cat) => {
                const IconComponent = cat.icon;
                return (
                  <div key={cat.key} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className={`w-7 h-7 rounded-lg ${cat.bg} ${cat.color} flex items-center justify-center shrink-0`}>
                          <IconComponent className="w-3.5 h-3.5" />
                        </div>
                        <span className="font-bold text-white">{cat.name}</span>
                        <span className="text-[11px] text-slate-500 font-mono-code">({cat.count} txns)</span>
                      </div>
                      <div className="text-right">
                        <span className="font-mono-code font-bold text-white">
                          ₹{(cat.amount ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                        <span className="text-[11px] text-slate-400 ml-2">
                          ({cat.percentage.toFixed(1)}%)
                        </span>
                      </div>
                    </div>

                    <div className="w-full h-2.5 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                      <div
                        style={{ width: `${Math.max(3, cat.percentage)}%` }}
                        className={`h-full ${cat.barColor} rounded-full transition-all duration-500`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Financial Wellness & Recommendation */}
          <div className="p-5 rounded-3xl bg-gradient-to-r from-indigo-950/60 to-slate-900 border border-indigo-800/40 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Healthy Financial Discipline</h4>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                {user.name}'s spending is balanced across primary categories, with food dining taking up 38% and academic textbooks taking up 52%. Their daily burn rate of ₹{analytics.dailyAverage} leaves sufficient buffer for the rest of the term.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. PARENT ALLOWANCE TAB: Send Allowance & Recharge Child's UniVault Cash */}
      {/* ========================================================================= */}
      {activeTab === 'parent_allowance' && (
        <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-200">
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/95 border border-slate-800 shadow-2xl backdrop-blur-md">
            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 to-emerald-700 text-white flex items-center justify-center mx-auto mb-3 shadow-lg shadow-emerald-600/30">
                <Send className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-extrabold text-white tracking-tight">
                Send Parent Allowance
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Direct bank/UPI transfer credited instantly to {user.name}'s UniVault Cash wallet.
              </p>
            </div>

            <form onSubmit={handleSendAllowance} className="space-y-5">
              {/* Recipient Snapshot */}
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="w-10 h-10 rounded-xl object-cover ring-1 ring-indigo-500"
                  />
                  <div>
                    <span className="text-xs font-bold text-white">{user.name}</span>
                    <span className="text-[11px] text-slate-400 block font-mono-code">{user.id}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Current Balance</span>
                  <span className="text-xs font-bold font-mono-code text-emerald-400">
                    ₹{(balances?.cash ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Amount input */}
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">
                  Allowance Amount (₹ INR)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-slate-400 font-mono-code">
                    ₹
                  </span>
                  <input
                    type="number"
                    min="100"
                    max="50000"
                    step="50"
                    required
                    value={allowanceAmount}
                    onChange={(e) => setAllowanceAmount(Number(e.target.value))}
                    className="w-full pl-9 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-lg font-bold font-mono-code text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {/* Quick Presets */}
                <div className="flex items-center gap-2 mt-2.5">
                  {[500, 1000, 2000, 5000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setAllowanceAmount(amt)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold font-mono-code transition-all cursor-pointer ${
                        allowanceAmount === amt
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-750'
                      }`}
                    >
                      ₹{amt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Payment Gateway Mode */}
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">
                  Payment Source
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['UPI', 'NetBanking', 'Card'] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                        paymentMethod === method
                          ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500'
                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                      }`}
                    >
                      {method === 'UPI' ? 'UPI (GPay/PhonePe)' : method === 'NetBanking' ? 'NetBanking (HDFC/SBI)' : 'Debit Card'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Note / Memo */}
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">
                  Note to Child (Optional)
                </label>
                <input
                  type="text"
                  value={allowanceNote}
                  onChange={(e) => setAllowanceNote(e.target.value)}
                  placeholder="e.g. September mess bill and printing expenses"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isDepositing}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white font-bold text-sm shadow-xl shadow-emerald-600/30 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                {isDepositing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Processing Instant Deposit...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirm & Send ₹{(allowanceAmount ?? 0).toLocaleString('en-IN')} Allowance</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. PARENT LIMITS TAB: Guardrails, Daily Caps & Emergency Card Freeze */}
      {/* ========================================================================= */}
      {activeTab === 'parent_limits' && (
        <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-200">
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/95 border border-slate-800 shadow-2xl backdrop-blur-md">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30 shrink-0">
                <Sliders className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white tracking-tight">
                  Spending Limits & Safety Guardrails
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Configure daily limits, low balance SMS notifications, and emergency locks for {user.name}.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveLimits} className="space-y-6">
              {/* Daily Spending Cap */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-xs font-bold text-white block">
                      Daily Spending Cap
                    </label>
                    <span className="text-[11px] text-slate-400">
                      Transactions above this threshold per calendar day will be halted.
                    </span>
                  </div>
                  <span className="text-base font-bold font-mono-code text-indigo-300">
                    ₹{tempDailyLimit} / day
                  </span>
                </div>

                <input
                  type="range"
                  min="500"
                  max="5000"
                  step="100"
                  value={tempDailyLimit}
                  onChange={(e) => setTempDailyLimit(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />

                <div className="flex justify-between text-[10px] text-slate-500 font-mono-code">
                  <span>₹500 (Strict)</span>
                  <span>₹2,500 (Moderate)</span>
                  <span>₹5,000 (Flexible)</span>
                </div>
              </div>

              {/* Low Balance Alert Threshold */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-xs font-bold text-white block">
                      Low Balance Warning Trigger
                    </label>
                    <span className="text-[11px] text-slate-400">
                      Send SMS alert when UniVault Cash falls below this amount.
                    </span>
                  </div>
                  <span className="text-base font-bold font-mono-code text-amber-300">
                    ₹{tempAlertThreshold}
                  </span>
                </div>

                <input
                  type="range"
                  min="200"
                  max="3000"
                  step="100"
                  value={tempAlertThreshold}
                  onChange={(e) => setTempAlertThreshold(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              {/* SMS Notification Toggle */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Bell className="w-5 h-5 text-indigo-400" />
                  <div>
                    <span className="text-xs font-bold text-white block">
                      Instant SMS Transaction Alerts
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Sent to registered parent mobile: {parent.mobileNumber}
                    </span>
                  </div>
                </div>

                <input
                  type="checkbox"
                  checked={smsAlerts}
                  onChange={(e) => setSmsAlerts(e.target.checked)}
                  className="w-5 h-5 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-900 border-slate-700 cursor-pointer"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
              >
                Save Spending Limits & Alert Rules
              </button>
            </form>

            {/* Emergency Freeze Section */}
            <div className="mt-8 pt-6 border-t border-slate-800 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>Emergency Card Lock</span>
              </h4>
              <p className="text-xs text-slate-400">
                Instantly freeze {user.name}'s digital student card in case of misplaced device or suspicious activity.
              </p>

              <button
                onClick={toggleCardFreeze}
                className={`w-full py-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  parent.instantFreeze
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    : 'bg-rose-950/80 hover:bg-rose-900 text-rose-200 border border-rose-800'
                }`}
              >
                {parent.instantFreeze ? (
                  <>
                    <Unlock className="w-4 h-4" />
                    <span>Unfreeze Card Now (Restore Transactions)</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Freeze Student Card Immediately</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
