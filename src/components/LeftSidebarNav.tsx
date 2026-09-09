import React, { useState } from 'react';
import { useWallet } from '../context/WalletContext';
import {
  Home,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  ChevronRight,
  PieChart,
  Sliders,
  Send,
  User,
  Bus,
  PanelLeftClose,
  PanelLeftOpen,
  Pill,
  GraduationCap,
  Building2,
  Utensils,
  Printer,
  BookOpen,
  Coffee,
} from 'lucide-react';

export const LeftSidebarNav: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    userRole,
    setUserRole,
    studentCategory,
    fees,
    urgentFees,
    triggerHapticFeedback,
    addToast,
    isSidebarExpanded: isExpanded,
    setIsSidebarExpanded: setIsExpanded,
  } = useWallet();

  const isHosteler = studentCategory === 'hosteler';

  // Fee dues calculation
  const tuitionFeesDue = fees.filter((f) => f.feeType === 'tuition' && (f.status === 'pending' || f.status === 'overdue'));
  const hostelFeesDue = fees.filter((f) => f.feeType === 'hostel' && (f.status === 'pending' || f.status === 'overdue'));
  const transportFeesDue = fees.filter((f) => f.feeType === 'transportation' && (f.status === 'pending' || f.status === 'overdue'));

  const tuitionDueSoon = urgentFees.some((f) => f.feeType === 'tuition');
  const hostelDueSoon = urgentFees.some((f) => f.feeType === 'hostel');
  const transportDueSoon = urgentFees.some((f) => f.feeType === 'transportation');

  // =========================================================================
  // PARENT VIEW SIDEBAR
  // =========================================================================
  if (userRole === 'parent') {
    const parentTabs = [
      {
        id: 'parent_home',
        label: 'Ward Home',
        sub: 'Child Balanced Amount',
        icon: Home,
        activeGradient: 'from-indigo-950 via-slate-900 to-indigo-950 border-purple-500/50 shadow-purple-950/40 text-white font-bold',
        activeBg: 'bg-indigo-600 text-white',
        indicatorColor: 'bg-purple-400',
      },
      {
        id: 'parent_transactions',
        label: 'Transactions',
        sub: 'Live Spending Feed',
        icon: ReceiptText,
        activeGradient: 'from-purple-950 via-slate-900 to-indigo-950 border-purple-500/50 shadow-purple-950/40 text-white font-bold',
        activeBg: 'bg-purple-600 text-white',
        indicatorColor: 'bg-purple-400',
      },
      {
        id: 'parent_analytics',
        label: 'Spend Analysis',
        sub: 'Category Rates',
        icon: PieChart,
        activeGradient: 'from-amber-950 via-slate-900 to-indigo-950 border-purple-500/50 shadow-purple-950/40 text-white font-bold',
        activeBg: 'bg-amber-600 text-white',
        indicatorColor: 'bg-amber-400',
      },
      {
        id: 'parent_allowance',
        label: 'Send Allowance',
        sub: 'Instant Deposit',
        icon: Send,
        activeGradient: 'from-emerald-950 via-slate-900 to-indigo-950 border-purple-500/50 shadow-purple-950/40 text-white font-bold',
        activeBg: 'bg-emerald-600 text-white',
        indicatorColor: 'bg-emerald-400',
      },
      {
        id: 'parent_limits',
        label: 'Limits & Safety',
        sub: 'Caps & Freezes',
        icon: Sliders,
        activeGradient: 'from-rose-950 via-slate-900 to-indigo-950 border-purple-500/50 shadow-purple-950/40 text-white font-bold',
        activeBg: 'bg-rose-600 text-white',
        indicatorColor: 'bg-rose-400',
      },
    ];

    return (
      <aside
        id="sidebar-parent-view"
        className="w-full space-y-4"
      >
        <div className="bg-slate-900/95 rounded-3xl p-3 sm:p-4 border border-slate-800 shadow-xl backdrop-blur-xl">
          {/* Header with expand/collapse toggle */}
          <div className="flex items-center justify-end mb-3 px-1 pb-2 border-b border-slate-800/80">
            <button
              id="btn-parent-toggle-sidebar"
              type="button"
              onClick={() => {
                triggerHapticFeedback();
                setIsExpanded(!isExpanded);
              }}
              className="p-2 rounded-xl text-slate-300 hover:text-white bg-slate-950/80 hover:bg-slate-800 border border-slate-700/80 transition-all cursor-pointer shadow-sm"
              title={isExpanded ? 'Close Slidebar' : 'Open Slidebar'}
            >
              {isExpanded ? (
                <PanelLeftClose className="w-4 h-4 text-purple-400" />
              ) : (
                <PanelLeftOpen className="w-4 h-4 text-purple-400" />
              )}
            </button>
          </div>

          {/* Parent Tab List */}
          <div className="space-y-1.5">
            {parentTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              if (!isExpanded) {
                // Symbols Only when Closed
                return (
                  <button
                    key={tab.id}
                    id={`sidebar-parent-${tab.id}`}
                    title={tab.label}
                    onClick={() => {
                      triggerHapticFeedback();
                      setActiveTab(tab.id as any);
                    }}
                    className={`w-full p-2.5 rounded-2xl flex items-center justify-center transition-all duration-200 cursor-pointer relative ${
                      isActive
                        ? `bg-gradient-to-r ${tab.activeGradient} border`
                        : 'hover:bg-slate-800/60 border border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors shrink-0 ${
                        isActive ? tab.activeBg : 'bg-slate-800/80 text-slate-400'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    {isActive && (
                      <div className={`absolute right-1.5 top-1/2 -translate-y-1/2 w-1.5 h-3 rounded-full ${tab.indicatorColor}`} />
                    )}
                  </button>
                );
              }

              // Show Symbols AND Names when Open
              return (
                <button
                  key={tab.id}
                  id={`sidebar-parent-${tab.id}`}
                  title={tab.label}
                  onClick={() => {
                    triggerHapticFeedback();
                    setActiveTab(tab.id as any);
                  }}
                  className={`w-full p-2.5 rounded-2xl flex items-center justify-between text-left transition-all duration-200 cursor-pointer ${
                    isActive
                      ? `bg-gradient-to-r ${tab.activeGradient} border`
                      : 'hover:bg-slate-800/60 border border-transparent text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors shrink-0 ${
                        isActive ? tab.activeBg : 'bg-slate-800/80 text-slate-400'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-bold block truncate">{tab.label}</span>
                      <span className="text-[10px] text-slate-400 block truncate">{tab.sub}</span>
                    </div>
                  </div>
                  {isActive && <div className={`w-1.5 h-4 rounded-full ${tab.indicatorColor} shrink-0`} />}
                </button>
              );
            })}
          </div>

          {/* Quick Switch to Student View */}
          <div className="mt-3 pt-3 border-t border-slate-800">
            <button
              onClick={() => {
                triggerHapticFeedback();
                setUserRole('student');
                setActiveTab('dashboard');
                addToast('Role Switched', 'Viewing Student Portal.', 'info');
              }}
              title="Switch to Student View"
              className="w-full py-2 px-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <User className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              {isExpanded && <span>Switch to Student View</span>}
            </button>
          </div>
        </div>
      </aside>
    );
  }

  // =========================================================================
  // STUDENT NAVIGATION SIDEBAR
  // - Open Slidebar (isExpanded=true): Displays Symbols, Names, Subtitles, Badges
  // - Close Slidebar (isExpanded=false): Displays Symbols ONLY (compact centered icons)
  // =========================================================================

  const studentTabs = [
    {
      id: 'dashboard',
      label: 'Home',
      sub: 'ID Card, Wallet & Budgets',
      badge: 'Hub',
      icon: Home,
      activeGradient: 'from-indigo-950 via-slate-900 to-indigo-900/40 border-indigo-500/60 ring-indigo-500/30 text-white font-bold',
      activeBg: 'bg-indigo-600 text-white shadow-md shadow-indigo-600/40',
      indicatorColor: 'bg-indigo-400 shadow-indigo-400/50',
      badgeStyle: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
      isActive: activeTab === 'dashboard',
      show: true,
    },
    {
      id: 'fees_tuition',
      label: 'Tuition Fees',
      sub: 'Semester Tuition & Academic Exams',
      badge: tuitionDueSoon ? 'Due Soon' : tuitionFeesDue.length > 0 ? '₹48.5k Due' : 'Paid',
      icon: GraduationCap,
      activeGradient: 'from-indigo-950 via-slate-900 to-indigo-900/40 border-indigo-500/60 ring-indigo-500/30 text-white font-bold',
      activeBg: 'bg-indigo-600 text-white shadow-md shadow-indigo-600/40',
      indicatorColor: 'bg-indigo-400 shadow-indigo-400/50',
      badgeStyle: tuitionDueSoon
        ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse'
        : tuitionFeesDue.length > 0
        ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
        : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      hasUrgentDot: tuitionDueSoon,
      isActive: activeTab === 'fees_tuition' || activeTab === 'fees',
      show: true,
    },
    {
      id: 'fees_hostel',
      label: 'Hostel Fees',
      sub: 'Kepler Hall Dorm & 4-Meal Mess',
      badge: hostelDueSoon ? 'Due Soon' : hostelFeesDue.length > 0 ? '₹28k Due' : 'Paid',
      icon: Building2,
      activeGradient: 'from-purple-950 via-slate-900 to-purple-900/40 border-purple-500/60 ring-purple-500/30 text-white font-bold',
      activeBg: 'bg-purple-600 text-white shadow-md shadow-purple-600/40',
      indicatorColor: 'bg-purple-400 shadow-purple-400/50',
      badgeStyle: hostelDueSoon
        ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse'
        : hostelFeesDue.length > 0
        ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
        : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      hasUrgentDot: hostelDueSoon,
      isActive: activeTab === 'fees_hostel',
      show: isHosteler,
    },
    {
      id: 'fees_transport',
      label: 'Transportation Fees',
      sub: 'Route 14 Bus Pass & Coach Transit',
      badge: transportDueSoon ? 'Due Soon' : transportFeesDue.length > 0 ? '₹14.2k Due' : 'Paid',
      icon: Bus,
      activeGradient: 'from-amber-950 via-slate-900 to-amber-900/40 border-amber-500/60 ring-amber-500/30 text-white font-bold',
      activeBg: 'bg-amber-600 text-white shadow-md shadow-amber-600/40',
      indicatorColor: 'bg-amber-400 shadow-amber-400/50',
      badgeStyle: transportDueSoon
        ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse'
        : transportFeesDue.length > 0
        ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
        : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      hasUrgentDot: transportDueSoon,
      isActive: activeTab === 'fees_transport',
      show: !isHosteler,
    },
    {
      id: 'medicine',
      label: 'Medicines',
      sub: 'Clinic & Prescription Allowance',
      badge: 'Dispensary',
      icon: Pill,
      activeGradient: 'from-rose-950 via-slate-900 to-rose-900/40 border-rose-500/60 ring-rose-500/30 text-white font-bold',
      activeBg: 'bg-rose-600 text-white shadow-md shadow-rose-600/40',
      indicatorColor: 'bg-rose-400 shadow-rose-400/50',
      badgeStyle: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
      isActive: activeTab === 'medicine',
      show: isHosteler,
    },
    {
      id: 'canteens',
      label: 'Canteens',
      sub: 'Food Courts & Mess Counters',
      badge: 'Dining',
      icon: Utensils,
      activeGradient: 'from-amber-950 via-slate-900 to-amber-900/40 border-amber-500/60 ring-amber-500/30 text-white font-bold',
      activeBg: 'bg-amber-600 text-white shadow-md shadow-amber-600/40',
      indicatorColor: 'bg-amber-400 shadow-amber-400/50',
      badgeStyle: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      isActive: activeTab === 'canteens',
      show: true,
    },
    {
      id: 'print_centers',
      label: 'Print Centers',
      sub: 'High-Speed Laser, Thesis & 3D Labs',
      badge: 'Print & 3D Lab',
      icon: Printer,
      activeGradient: 'from-cyan-950 via-slate-900 to-cyan-900/40 border-cyan-500/60 ring-cyan-500/30 text-white font-bold',
      activeBg: 'bg-cyan-600 text-white shadow-md shadow-cyan-600/40',
      indicatorColor: 'bg-cyan-400 shadow-cyan-400/50',
      badgeStyle: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
      isActive: activeTab === 'print_centers',
      show: true,
    },
    {
      id: 'library',
      label: 'Library',
      sub: 'Books, Pods & Research Hub',
      badge: 'Academic',
      icon: BookOpen,
      activeGradient: 'from-indigo-950 via-slate-900 to-indigo-900/40 border-indigo-500/60 ring-indigo-500/30 text-white font-bold',
      activeBg: 'bg-indigo-600 text-white shadow-md shadow-indigo-600/40',
      indicatorColor: 'bg-indigo-400 shadow-indigo-400/50',
      badgeStyle: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
      isActive: activeTab === 'library',
      show: true,
    },
    {
      id: 'cafes',
      label: 'Cafes',
      sub: 'Espresso Bars & Fresh Bakes',
      badge: 'Coffee',
      icon: Coffee,
      activeGradient: 'from-rose-950 via-slate-900 to-rose-900/40 border-rose-500/60 ring-rose-500/30 text-white font-bold',
      activeBg: 'bg-rose-600 text-white shadow-md shadow-rose-600/40',
      indicatorColor: 'bg-rose-400 shadow-rose-400/50',
      badgeStyle: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
      isActive: activeTab === 'cafes',
      show: true,
    },
    {
      id: 'transactions',
      label: 'Transactions',
      sub: 'Activity & Digital Receipts',
      badge: 'Live',
      icon: ReceiptText,
      activeGradient: 'from-purple-950 via-slate-900 to-purple-900/40 border-purple-500/60 ring-purple-500/30 text-white font-bold',
      activeBg: 'bg-purple-600 text-white shadow-md shadow-purple-600/40',
      indicatorColor: 'bg-purple-400 shadow-purple-400/50',
      badgeStyle: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
      isActive: activeTab === 'transactions',
      show: true,
    },
  ];

  return (
    <aside id="sidebar-student-view" className="w-full space-y-3">
      {/* Navigation Card */}
      <div className="bg-slate-900/95 rounded-3xl p-3 sm:p-4 border border-slate-800 shadow-xl backdrop-blur-xl">
        {/* Navigation Header with Open/Close Slidebar Switch */}
        <div className="flex items-center justify-end mb-2.5 px-1 pb-2 border-b border-slate-800/80">
          <button
            type="button"
            id="btn-toggle-slidebar"
            onClick={() => {
              triggerHapticFeedback();
              setIsExpanded(!isExpanded);
            }}
            className="p-2 rounded-xl text-slate-300 hover:text-white bg-slate-950/80 hover:bg-slate-800 border border-slate-700/80 transition-all cursor-pointer shadow-sm"
            title={isExpanded ? 'Close Slidebar (Symbols Only)' : 'Open Slidebar (Show Names)'}
          >
            {isExpanded ? (
              <PanelLeftClose className="w-4 h-4 text-indigo-400" />
            ) : (
              <PanelLeftOpen className="w-4 h-4 text-indigo-400" />
            )}
          </button>
        </div>

        {/* Tab Items List */}
        <div className="space-y-1.5">
          {studentTabs
            .filter((t) => t.show)
            .map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.isActive;

              if (!isExpanded) {
                // CLOSED SLIDEBAR: ONLY SHOW SYMBOLS
                return (
                  <button
                    key={tab.id}
                    id={`sidebar-btn-${tab.id}`}
                    title={tab.label}
                    onClick={() => {
                      triggerHapticFeedback();
                      setActiveTab(tab.id as any);
                    }}
                    className={`w-full p-2.5 rounded-2xl flex items-center justify-center transition-all duration-200 cursor-pointer relative ${
                      isActive
                        ? `bg-gradient-to-r ${tab.activeGradient} ring-1 shadow-lg`
                        : 'hover:bg-slate-800/60 border border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="relative shrink-0 flex items-center justify-center">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                          isActive ? tab.activeBg : 'bg-slate-800/80 text-slate-400'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      {tab.hasUrgentDot && !isActive && (
                        <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500 ring-2 ring-slate-950" />
                        </span>
                      )}
                    </div>
                    {isActive && (
                      <div className={`absolute right-1.5 top-1/2 -translate-y-1/2 w-1.5 h-3.5 rounded-full ${tab.indicatorColor}`} />
                    )}
                  </button>
                );
              }

              // OPEN SLIDEBAR: SHOW SYMBOLS AND NAMES ALSO
              return (
                <button
                  key={tab.id}
                  id={`sidebar-btn-${tab.id}`}
                  title={tab.label}
                  onClick={() => {
                    triggerHapticFeedback();
                    setActiveTab(tab.id as any);
                  }}
                  className={`w-full p-2.5 rounded-2xl flex items-center justify-between text-left transition-all duration-200 cursor-pointer ${
                    isActive
                      ? `bg-gradient-to-r ${tab.activeGradient} ring-1 shadow-lg`
                      : 'hover:bg-slate-800/60 border border-transparent text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative shrink-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                          isActive ? tab.activeBg : 'bg-slate-800/80 text-slate-400'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      {tab.hasUrgentDot && !isActive && (
                        <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500 ring-2 ring-slate-950" />
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-bold text-white tracking-tight">{tab.label}</span>
                        {isActive && tab.badge && (
                          <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded border ${tab.badgeStyle}`}>
                            {tab.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 truncate mt-0.5">
                        {tab.sub}
                      </p>
                    </div>
                  </div>
                  {isActive ? (
                    <div className={`w-1.5 h-4 rounded-full ${tab.indicatorColor} shrink-0`} />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
                  )}
                </button>
              );
            })}
        </div>
      </div>
    </aside>
  );
};
