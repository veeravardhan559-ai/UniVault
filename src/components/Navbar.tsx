import React, { useState } from 'react';
import { useWallet } from '../context/WalletContext';
import {
  ShieldCheck,
  CreditCard,
  QrCode,
  ArrowLeftRight,
  Store,
  LogOut,
  RotateCcw,
  Smartphone,
  Monitor,
  ChevronDown,
  Sparkles,
  Lock,
  Home,
  Bus,
} from 'lucide-react';

interface NavbarProps {
  isMobileDeviceView: boolean;
  setIsMobileDeviceView: (val: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ isMobileDeviceView, setIsMobileDeviceView }) => {
  const {
    user,
    parent,
    userRole,
    setUserRole,
    studentCategory,
    setStudentCategory,
    isAuthenticated,
    balances,
    activeTab,
    setActiveTab,
    setIsScannerOpen,
    setIsShowQrOpen,
    logout,
    resetAllData,
    triggerHapticFeedback,
    addToast,
  } = useWallet();

  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Left Side: Brand Logo & Campus FinTech Identity */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Brand / Logo */}
          <div
            id="brand-logo-univault"
            className="flex items-center gap-2.5 sm:gap-3 cursor-pointer shrink-0"
            onClick={() => {
              triggerHapticFeedback();
              setActiveTab(userRole === 'parent' ? 'parent_home' : 'dashboard');
            }}
          >
            <div className="relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-indigo-800 text-white shadow-lg shadow-indigo-600/30 ring-1 ring-white/20">
              <ShieldCheck className="w-5 h-5 text-indigo-100" />
              <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
            </div>

            <div className="shrink-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="text-base sm:text-lg font-bold tracking-tight text-white font-mono-code">UniVault</span>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-indigo-950/80 text-indigo-300 border border-indigo-700/50">
                  <Sparkles className="w-2.5 h-2.5" /> Campus FinTech
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-medium hidden sm:block">
                Collegiate Wallet & Student ID • Apex State
              </p>
            </div>
          </div>
        </div>

        {/* Right Side: Role Badge, View Toggle, and Profile Option */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Role Indicator */}
          {isAuthenticated && userRole === 'parent' && (
            <div
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border bg-purple-950/80 border-purple-700/80 text-purple-200 text-xs font-semibold"
            >
              <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
              <span>Parent</span>
              <span className="text-[10px] text-purple-300/80 font-mono-code">(Student: {user.name.split(' ')[0]})</span>
            </div>
          )}

          {/* View mode toggle button */}
          <button
            id="btn-view-mode-toggle"
            onClick={() => setIsMobileDeviceView(!isMobileDeviceView)}
            className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-800 text-slate-300 transition-colors shrink-0 cursor-pointer"
            title="Toggle between Desktop Dashboard and iPhone Device Mockup Frame"
          >
            {isMobileDeviceView ? (
              <>
                <Monitor className="w-3.5 h-3.5 text-indigo-400" />
                <span className="hidden xs:inline">Desktop</span>
              </>
            ) : (
              <>
                <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden xs:inline">Mobile Shell</span>
              </>
            )}
          </button>

          {/* Profile & Dropdown (Always on the right) */}
          {isAuthenticated ? (
            <div className="relative">
              <button
                id="btn-profile-dropdown"
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-colors cursor-pointer"
                title="Account Profile Options"
              >
                {userRole === 'parent' ? (
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-md">
                    {parent.name.split(' ').map(n => n[0]).join('')}
                  </div>
                ) : (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="w-8 h-8 rounded-lg object-cover ring-2 ring-indigo-500/50"
                  />
                )}
                <div className="hidden lg:flex flex-col text-left">
                  <span className="text-xs font-semibold text-slate-200 leading-tight">
                    {userRole === 'parent' ? parent.name : user.name}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono-code leading-tight">
                    {userRole === 'parent' ? `${parent.relationship} (${parent.mobileNumber})` : `${user.id} • ${studentCategory === 'hosteler' ? 'Hosteler' : 'Day Scholar'}`}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {profileDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setProfileDropdownOpen(false)}
                  ></div>
                  <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                    <div className="p-3 border-b border-slate-800">
                      <p className="text-xs font-bold text-white">
                        {userRole === 'parent' ? parent.name : user.name}
                      </p>
                      <p className="text-[11px] text-slate-400 font-mono-code">
                        {userRole === 'parent' ? `Parent Mobile: ${parent.mobileNumber}` : user.id}
                      </p>
                      <p className="text-[11px] text-indigo-400 mt-0.5">
                        {userRole === 'parent' ? `Linked Wallet: ${user.name}` : `${user.department} • ${studentCategory === 'hosteler' ? 'Hosteler' : 'Day Scholar'}`}
                      </p>
                    </div>

                    <div className="py-1">
                      {userRole === 'parent' ? (
                        <>
                          <button
                            onClick={() => {
                              setProfileDropdownOpen(false);
                              setActiveTab('parent_allowance');
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                          >
                            <CreditCard className="w-4 h-4 text-emerald-400" />
                            <span>Send Child Allowance</span>
                          </button>
                          <button
                            onClick={() => {
                              setProfileDropdownOpen(false);
                              setUserRole('student');
                              setActiveTab('dashboard');
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                          >
                            <ArrowLeftRight className="w-4 h-4 text-indigo-400" />
                            <span>Switch to Student View</span>
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => {
                              setProfileDropdownOpen(false);
                              setIsShowQrOpen(true);
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                          >
                            <QrCode className="w-4 h-4 text-emerald-400" />
                            <span>Show Student ID QR</span>
                          </button>
                          <button
                            onClick={() => {
                              setProfileDropdownOpen(false);
                              setActiveTab('fees');
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                          >
                            <CreditCard className="w-4 h-4 text-indigo-400" />
                            <span>Tuition & Campus Fees</span>
                          </button>
                        </>
                      )}

                      <button
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          setActiveTab('login');
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                      >
                        <Lock className="w-4 h-4 text-amber-400" />
                        <span>Switch User / Test Login</span>
                      </button>

                      <button
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          resetAllData();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4 text-indigo-400" />
                        <span>Reset Balances & Demo Data</span>
                      </button>
                    </div>

                    <div className="pt-1 border-t border-slate-800">
                      <button
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Lock & Sign Out</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <button
              onClick={() => setActiveTab('login')}
              className="flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
            >
              <span>Login Portal</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
