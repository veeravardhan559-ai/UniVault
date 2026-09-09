import React, { useState } from 'react';
import { useWallet } from '../context/WalletContext';
import { FeeItem, FeeType, StudentCategory } from '../types';
import { getFeeDueInfo } from '../utils/formatters';
import {
  GraduationCap,
  Home,
  Bus,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Download,
  Receipt,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  Info,
  Calendar,
  Building2,
  ChevronRight,
  Filter,
  CreditCard,
  BellRing,
} from 'lucide-react';

export const FeesManagementView: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    fees,
    urgentFees,
    urgentFeesCount,
    hasFeesDueWithin7Days,
    studentCategory,
    user,
    balances,
    setSelectedFeeToPay,
    setIsPayFeeModalOpen,
    setSelectedReceiptTx,
    transactions,
    triggerHapticFeedback,
    addToast,
  } = useWallet();

  const [activeFilter, setActiveFilter] = useState<'all' | 'tuition' | 'hostel' | 'transportation'>(() => {
    if (activeTab === 'fees_tuition') return 'tuition';
    if (activeTab === 'fees_hostel') return 'hostel';
    if (activeTab === 'fees_transport') return 'transportation';
    return 'all';
  });
  const [selectedTerm, setSelectedTerm] = useState<string>('all');

  // Keep filter in sync when navigated from specific sidebar tabs
  React.useEffect(() => {
    if (activeTab === 'fees_tuition') setActiveFilter('tuition');
    else if (activeTab === 'fees_hostel') setActiveFilter('hostel');
    else if (activeTab === 'fees_transport') setActiveFilter('transportation');
  }, [activeTab]);

  // Filter fees based on active student category and tab filter
  const visibleFees = fees.filter((fee) => {
    // 1. Category relevance
    if (fee.applicableTo === 'hosteler' && studentCategory !== 'hosteler') {
      return false;
    }
    if (fee.applicableTo === 'day_scholar' && studentCategory !== 'day_scholar') {
      return false;
    }

    // 2. Type filter
    if (activeFilter !== 'all' && fee.feeType !== activeFilter) {
      return false;
    }

    // 3. Term filter
    if (selectedTerm !== 'all' && fee.term !== selectedTerm) {
      return false;
    }

    return true;
  });

  const totalPending = visibleFees
    .filter((f) => f.status === 'pending' || f.status === 'overdue')
    .reduce((sum, f) => sum + f.amount, 0);

  const totalPaid = visibleFees
    .filter((f) => f.status === 'paid')
    .reduce((sum, f) => sum + f.amount, 0);

  const handleOpenPayModal = (fee: FeeItem) => {
    triggerHapticFeedback();
    setSelectedFeeToPay(fee);
    setIsPayFeeModalOpen(true);
  };

  const handleDownloadReceipt = (fee: FeeItem) => {
    triggerHapticFeedback();
    const linkedTx = transactions.find((t) => t.receiptId === fee.receiptNumber || t.id === fee.transactionId);
    if (linkedTx) {
      setSelectedReceiptTx(linkedTx);
    } else {
      addToast(
        'Receipt Downloaded',
        `Official University Bursar receipt ${fee.receiptNumber || 'REC-8849'} saved to device.`,
        'success'
      );
    }
  };

  return (
    <div className="space-y-6 pb-12" id="fees-management-view">
      {/* HEADER BANNER */}
      <div className="p-5 sm:p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Apex Bursar & Finance
              </span>
              <span className="text-xs text-slate-400 font-mono-code">Academic Year 2026-27</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Campus Fees & Dues Portal
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Pay semester Tuition, {studentCategory === 'hosteler' ? 'Hostel & Mess Boarding' : 'Transit Bus Pass & Transportation'} fees directly with instant digital bursar receipts.
            </p>
          </div>

          {/* STUDENT STATUS BADGE */}
          <div className="flex items-center gap-2 shrink-0">
            {studentCategory === 'hosteler' ? (
              <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-purple-950/80 border border-purple-700/60 text-purple-200 text-xs font-bold shadow-md shadow-purple-950/40">
                <Building2 className="w-4 h-4 text-purple-400" />
                <span>Hosteler (Residential & Mess)</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-amber-950/80 border border-amber-700/60 text-amber-200 text-xs font-bold shadow-md shadow-amber-950/40">
                <Bus className="w-4 h-4 text-amber-400" />
                <span>Day Scholar (Transit Route 14)</span>
              </div>
            )}
          </div>
        </div>

        {/* ACTIVE CATEGORY CONTEXT BAR */}
        <div className="mt-5 pt-4 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] text-slate-400 block font-medium">Standard Program</span>
              <p className="text-xs font-bold text-white truncate">B.Tech Computer Science</p>
            </div>
          </div>

          {studentCategory === 'hosteler' ? (
            <div className="p-3 rounded-2xl bg-purple-950/40 border border-purple-800/50 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center shrink-0">
                <Home className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] text-purple-300/80 block font-medium">Hostel Allocation</span>
                <p className="text-xs font-bold text-white truncate">{user.dormRoom || 'Kepler Hall, Rm 314-B'}</p>
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-2xl bg-amber-950/40 border border-amber-800/50 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0">
                <Bus className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] text-amber-300/80 block font-medium">Transit Route Allocation</span>
                <p className="text-xs font-bold text-white truncate">{user.busRouteNumber || 'Route 14 (Express Bus)'}</p>
              </div>
            </div>
          )}

          <div className="p-3 rounded-2xl bg-emerald-950/40 border border-emerald-800/50 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] text-emerald-300/80 block font-medium">UniVault Cash Available</span>
              <p className="text-xs font-bold text-white font-mono-code">
                ₹{(balances?.cash ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* METRICS ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Metric 1: Pending Dues */}
        <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400 font-semibold">Total Dues Pending</span>
            <span className="p-1.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-white font-mono-code tracking-tight">
            ₹{(totalPending ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[11px] text-amber-400/90 mt-1.5 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 shrink-0" />
            <span>Due on or before Sep 30, 2026</span>
          </p>
        </div>

        {/* Metric 2: Total Paid */}
        <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400 font-semibold">Total Fees Settled</span>
            <span className="p-1.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono-code tracking-tight">
            ₹{(totalPaid ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[11px] text-slate-400 mt-1.5">
            Verified across 2 academic semesters
          </p>
        </div>

        {/* Metric 3: Fee Category Coverage */}
        <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400 font-semibold">Fee Structure Types</span>
            <span className="p-1.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Sparkles className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className="px-2.5 py-1 rounded-xl bg-indigo-500/20 text-indigo-300 font-bold text-xs border border-indigo-500/30">
              Tuition Fee
            </span>
            {studentCategory === 'hosteler' ? (
              <span className="px-2.5 py-1 rounded-xl bg-purple-500/20 text-purple-300 font-bold text-xs border border-purple-500/30">
                Hostel Fee
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-xl bg-amber-500/20 text-amber-300 font-bold text-xs border border-amber-500/30">
                Transportation Fee
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Dynamic structure for {studentCategory === 'hosteler' ? 'Residential Hosteler' : 'Commuting Day Scholar'}
          </p>
        </div>
      </div>

      {/* URGENT FEE DUE NOTIFICATION BANNER (When any fee is due within 7 days) */}
      {hasFeesDueWithin7Days && (
        <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-rose-950/80 via-slate-900 to-amber-950/60 border border-rose-500/50 shadow-xl relative overflow-hidden animate-in fade-in duration-300">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 shrink-0 mt-0.5 animate-pulse">
                <BellRing className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-rose-500 text-white shadow-sm">
                    ⚠️ Due Within 7 Days
                  </span>
                  <span className="text-xs font-bold text-rose-300">
                    {urgentFeesCount} Outstanding {urgentFeesCount === 1 ? 'Fee Requires' : 'Fees Require'} Immediate Payment
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {urgentFees.map((uf) => {
                    const info = getFeeDueInfo(uf.dueDate);
                    return `${uf.title} (Due in ${info.daysLeft} days on ${uf.dueDate})`;
                  }).join(' • ')}
                </p>
              </div>
            </div>
            <button
              type="button"
              id="btn-urgent-fee-fastpay"
              onClick={() => {
                if (urgentFees.length > 0) {
                  handleOpenPayModal(urgentFees[0]);
                }
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg shadow-rose-600/30 active:scale-95 transition-all cursor-pointer shrink-0"
            >
              <CreditCard className="w-4 h-4" />
              <span>Pay Urgent Fee Now</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* TWO CAMPUS FEE TABS & FILTER BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        {/* Two Campus Fee Tabs (Tuition Fee for All + Hostel Fee for Hostlers / Transportation Fee for Day Scholars) */}
        <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-slate-900 border border-slate-800 overflow-x-auto scrollbar-none shadow-md max-w-full">
          <button
            type="button"
            id="filter-fee-all"
            onClick={() => {
              triggerHapticFeedback();
              setActiveFilter('all');
            }}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              activeFilter === 'all'
                ? 'bg-slate-800 text-white shadow-md border border-slate-700'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <span>All Campus Dues</span>
            {hasFeesDueWithin7Days && (
              <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping" />
            )}
          </button>

          {/* TAB 1: TUITION FEE (FOR ALL STUDENTS) */}
          <button
            type="button"
            id="filter-fee-tuition"
            onClick={() => {
              triggerHapticFeedback();
              setActiveFilter('tuition');
            }}
            className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              activeFilter === 'tuition'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 ring-1 ring-indigo-400'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <GraduationCap className="w-4 h-4 shrink-0" />
            <span>1. Tuition Fee (All Students)</span>
            {urgentFees.some((f) => f.feeType === 'tuition') && (
              <span className="px-1.5 py-0.2 rounded-full text-[9px] font-extrabold bg-rose-500 text-white animate-pulse">
                Due Soon
              </span>
            )}
          </button>

          {/* TAB 2 FOR HOSTELERS: HOSTEL FEE */}
          {studentCategory === 'hosteler' && (
            <button
              type="button"
              id="filter-fee-hostel"
              onClick={() => {
                triggerHapticFeedback();
                setActiveFilter('hostel');
              }}
              className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                activeFilter === 'hostel'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30 ring-1 ring-purple-400'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Home className="w-4 h-4 shrink-0" />
              <span>2. Hostel Fee (Hostlers Only)</span>
              {urgentFees.some((f) => f.feeType === 'hostel') && (
                <span className="px-1.5 py-0.2 rounded-full text-[9px] font-extrabold bg-rose-500 text-white animate-pulse">
                  Due Soon
                </span>
              )}
            </button>
          )}

          {/* TAB 2 FOR DAY SCHOLARS: TRANSPORTATION FEE */}
          {studentCategory === 'day_scholar' && (
            <button
              type="button"
              id="filter-fee-transportation"
              onClick={() => {
                triggerHapticFeedback();
                setActiveFilter('transportation');
              }}
              className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                activeFilter === 'transportation'
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30 ring-1 ring-amber-400'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Bus className="w-4 h-4 shrink-0" />
              <span>2. Transportation Fee (Day Scholars Only)</span>
              {urgentFees.some((f) => f.feeType === 'transportation') && (
                <span className="px-1.5 py-0.2 rounded-full text-[9px] font-extrabold bg-rose-500 text-white animate-pulse">
                  Due Soon
                </span>
              )}
            </button>
          )}
        </div>

        {/* Term Dropdown */}
        <div className="flex items-center gap-2 shrink-0">
          <label className="text-xs text-slate-400 font-medium">Academic Term:</label>
          <select
            value={selectedTerm}
            onChange={(e) => setSelectedTerm(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs font-medium focus:outline-none focus:border-indigo-500"
          >
            <option value="all">All Semesters</option>
            <option value="Fall Semester 2026">Fall Semester 2026</option>
            <option value="Spring Semester 2026">Spring Semester 2026</option>
          </select>
        </div>
      </div>

      {/* FEES LIST */}
      <div className="space-y-4">
        {visibleFees.map((fee) => {
          const isPaid = fee.status === 'paid';
          const isHostel = fee.feeType === 'hostel';
          const isTransport = fee.feeType === 'transportation';

          return (
            <div
              key={fee.id}
              className={`p-5 sm:p-6 rounded-3xl bg-slate-900 border transition-all ${
                isPaid
                  ? 'border-slate-800 hover:border-slate-700/80'
                  : isHostel
                  ? 'border-purple-800/50 bg-gradient-to-b from-slate-900 to-purple-950/20'
                  : isTransport
                  ? 'border-amber-800/50 bg-gradient-to-b from-slate-900 to-amber-950/20'
                  : 'border-indigo-800/50 bg-gradient-to-b from-slate-900 to-indigo-950/20'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                {/* Left Info */}
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Badge */}
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                        fee.feeType === 'tuition'
                          ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                          : fee.feeType === 'hostel'
                          ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                          : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                      }`}
                    >
                      {fee.feeType === 'tuition' && '🎓 Tuition & Academics'}
                      {fee.feeType === 'hostel' && '🏠 Hostel & Meal Plan'}
                      {fee.feeType === 'transportation' && '🚌 Transit Bus Pass'}
                    </span>

                    <span className="text-xs text-slate-400 font-medium">{fee.term}</span>

                    {/* Status Pill */}
                    {isPaid ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Paid • {fee.paidAt}</span>
                      </span>
                    ) : (() => {
                      const dueInfo = getFeeDueInfo(fee.dueDate);
                      if (dueInfo.isWithin7Days) {
                        return (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse">
                            <AlertTriangle className="w-3 h-3 text-rose-400 shrink-0" />
                            <span>
                              {dueInfo.isOverdue
                                ? `Overdue (${Math.abs(dueInfo.daysLeft)}d ago)`
                                : dueInfo.isDueToday
                                ? 'Due Today!'
                                : `⚠️ Due in ${dueInfo.daysLeft} days (${fee.dueDate})`}
                            </span>
                          </span>
                        );
                      }
                      return (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          <Clock className="w-3 h-3" />
                          <span>Pending • Due: {fee.dueDate}</span>
                        </span>
                      );
                    })()}
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                    {fee.title}
                  </h3>

                  <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
                    {fee.description}
                  </p>

                  {/* Item Breakdown Accordion / Pill List */}
                  <div className="pt-2">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                      Fee Inclusions & Surcharges:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {fee.breakdown.map((item, idx) => (
                        <div
                          key={idx}
                          className="p-2 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between text-slate-300"
                        >
                          <span className="text-slate-400 truncate pr-2">• {item.label}</span>
                          <span className="font-mono-code font-semibold text-slate-200 shrink-0">
                            ₹{(item.amount ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Amount & Actions */}
                <div className="lg:text-right flex flex-col justify-between sm:items-end gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-800 shrink-0 min-w-[200px]">
                  <div>
                    <span className="text-xs text-slate-400 block font-medium">Net Fee Amount</span>
                    <p className="text-xl sm:text-2xl font-black font-mono-code text-white">
                      ₹{(fee.amount ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </p>
                  </div>

                  {isPaid ? (
                    <button
                      type="button"
                      id={`btn-download-receipt-${fee.id}`}
                      onClick={() => handleDownloadReceipt(fee)}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700/80 text-slate-200 border border-slate-700 font-bold text-xs transition-colors cursor-pointer w-full sm:w-auto"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Download Receipt ({fee.receiptNumber || 'REC-8849'})</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      id={`btn-pay-fee-${fee.id}`}
                      onClick={() => handleOpenPayModal(fee)}
                      className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-bold text-xs shadow-lg transition-all cursor-pointer active:scale-95 w-full sm:w-auto ${
                        fee.feeType === 'hostel'
                          ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-purple-600/30'
                          : fee.feeType === 'transportation'
                          ? 'bg-gradient-to-r from-amber-600 to-emerald-600 hover:from-amber-500 hover:to-emerald-500 text-white shadow-amber-600/30'
                          : 'bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white shadow-indigo-600/30'
                      }`}
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>Pay ₹{(fee.amount ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })} Now</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* FOOTER BURSAR NOTICE */}
      <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs text-slate-400 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-slate-300">Apex State University Bursar Policy</p>
          <p className="leading-relaxed">
            All Tuition, Hostel room rent, and Transportation coach pass payments made via UniVault are immediately credited to your student ledger. Digital receipts include a cryptographically signed university seal acceptable for educational loan tax exemption (Section 80E).
          </p>
        </div>
      </div>
    </div>
  );
};
