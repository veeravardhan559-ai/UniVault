import React, { useState } from 'react';
import { useWallet } from '../context/WalletContext';
import {
  RotateCw,
  Shield,
  PhoneCall,
  MapPin,
  CheckCircle,
  QrCode,
  Home,
  Bus,
  Sparkles,
} from 'lucide-react';
import { motion } from 'motion/react';

export const StudentIdCard: React.FC = () => {
  const { user, studentCategory, setIsShowQrOpen, triggerHapticFeedback } = useWallet();
  const [isFlipped, setIsFlipped] = useState(false);

  const isHosteler = studentCategory === 'hosteler';
  const categoryLabel = isHosteler ? 'HOSTLER' : 'DAYS SCHOLAR';

  return (
    <div className="w-full">
      {/* Top Controls Bar */}
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Official Campus ID Card
          </span>
          <span
            className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border tracking-wide ${
              isHosteler
                ? 'bg-purple-950/80 text-purple-300 border-purple-500/40'
                : 'bg-amber-950/80 text-amber-300 border-amber-500/40'
            }`}
          >
            {categoryLabel}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              triggerHapticFeedback();
              setIsShowQrOpen(true);
            }}
            className="flex items-center gap-1.5 text-xs text-slate-300 hover:text-white bg-slate-800/70 hover:bg-slate-700/80 px-2.5 py-1 rounded-lg border border-slate-700/60 transition-colors cursor-pointer"
          >
            <QrCode className="w-3.5 h-3.5 text-emerald-400" />
            <span>ID QR</span>
          </button>
          <button
            onClick={() => {
              triggerHapticFeedback();
              setIsFlipped(!isFlipped);
            }}
            className="flex items-center gap-1.5 text-xs text-indigo-300 hover:text-indigo-200 bg-indigo-950/60 hover:bg-indigo-900/60 px-2.5 py-1 rounded-lg border border-indigo-800/50 transition-colors cursor-pointer"
            title="Flip to view card details & student address"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>Flip Card</span>
          </button>
        </div>
      </div>

      {/* Increased Card container size so everything displays fully without clipping */}
      <div className="relative w-full min-h-[300px] sm:min-h-[330px] md:min-h-[340px] perspective-1000 select-none">
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-full h-full relative [transform-style:preserve-3d] cursor-pointer"
          onClick={() => {
            triggerHapticFeedback();
            setIsFlipped(!isFlipped);
          }}
        >
          {/* ================= FRONT OF CARD ================= */}
          <div
            className="w-full min-h-[300px] sm:min-h-[330px] md:min-h-[340px] rounded-3xl p-5 sm:p-6 md:p-7 overflow-hidden flex flex-col justify-between [backface-visibility:hidden] shadow-2xl border border-slate-700/70 shadow-indigo-950/50 bg-gradient-to-br from-slate-900 via-indigo-950/90 to-slate-900 text-white relative"
          >
            {/* Holographic foil & texture shimmer overlay */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-500/20 via-purple-500/10 to-transparent pointer-events-none" />
            <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-indigo-500/15 blur-3xl pointer-events-none" />
            <div className="absolute -left-12 -bottom-12 w-56 h-56 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />

            {/* Top Row: Crest, University Name, Category Badge & Verification */}
            <div className="relative z-10 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {/* University Crest */}
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-amber-400 via-amber-300 to-yellow-500 p-0.5 shadow-md shadow-amber-500/20 shrink-0">
                  <div className="w-full h-full rounded-[14px] bg-slate-950 flex items-center justify-center border border-amber-400/40">
                    <Shield className="w-6 h-6 text-amber-300" />
                  </div>
                </div>

                <div className="min-w-0">
                  <h3 className="text-xs sm:text-sm md:text-base font-extrabold tracking-wide uppercase text-slate-100 font-mono-code truncate">
                    Apex State University
                  </h3>
                  <p className="text-[10px] sm:text-xs text-indigo-300 font-medium tracking-tight">
                    Office of the Registrar • Student Identification
                  </p>
                </div>
              </div>

              {/* Verified & Category Pill */}
              <div className="flex flex-col sm:flex-row items-end sm:items-center gap-1.5 shrink-0">
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider border shadow-sm ${
                    isHosteler
                      ? 'bg-purple-600/30 text-purple-200 border-purple-400/50'
                      : 'bg-amber-600/30 text-amber-200 border-amber-400/50'
                  }`}
                >
                  {categoryLabel}
                </span>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800/80 text-emerald-400 border border-slate-700/70 text-[10px] font-bold font-mono-code">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>VERIFIED</span>
                </div>
              </div>
            </div>

            {/* Middle Row: Student Photo, Full Name, Category Banner, Department & Academic Details */}
            <div className="relative z-10 flex items-center gap-3.5 sm:gap-6 my-auto py-2 sm:py-3">
              {/* Student Portrait */}
              <div className="relative shrink-0">
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-16 h-16 sm:w-24 sm:h-24 md:w-26 md:h-26 rounded-2xl object-cover border-2 border-slate-600/80 shadow-xl ring-2 ring-indigo-500/30"
                />
                <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-slate-950 rounded-full p-0.5 sm:p-1 shadow-md">
                  <CheckCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[3]" />
                </div>
              </div>

              {/* Student Details with Category Named Clearly */}
              <div className="flex-1 min-w-0">
                {/* Category Banner on Student Card */}
                <div className="inline-flex flex-wrap items-center gap-1.5 px-2 sm:px-2.5 py-0.5 rounded-md bg-slate-950/80 border border-slate-800 mb-1 max-w-full">
                  {isHosteler ? (
                    <Home className="w-3 h-3 text-purple-400 shrink-0" />
                  ) : (
                    <Bus className="w-3 h-3 text-amber-400 shrink-0" />
                  )}
                  <span className="text-[9px] sm:text-[10px] font-black tracking-wider uppercase text-slate-200 font-mono-code truncate">
                    STUDENT CATEGORY: <span className={isHosteler ? 'text-purple-300' : 'text-amber-300'}>{categoryLabel}</span>
                  </span>
                </div>

                <h2 className="text-base sm:text-2xl font-black text-white tracking-tight truncate leading-tight">
                  {user.name}
                </h2>

                <p className="text-[11px] sm:text-sm font-semibold text-indigo-300 truncate mt-0.5">
                  {user.department}
                </p>

                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-1 text-[11px] sm:text-xs text-slate-300">
                  <span className="font-mono-code font-bold text-white bg-slate-950/60 px-1.5 py-0.2 rounded border border-slate-800">
                    ID: {user.id}
                  </span>
                  <span className="text-slate-500 hidden sm:inline">•</span>
                  <span className="font-medium text-slate-300 truncate">{user.academicYear}</span>
                </div>
              </div>

              {/* Holographic Smart EMV Chip */}
              <div className="hidden md:flex flex-col items-center justify-center w-14 h-12 rounded-xl bg-gradient-to-br from-amber-200 via-amber-400 to-amber-600 border border-amber-300/60 shadow-inner p-1.5 shrink-0">
                <div className="w-full h-full border border-amber-900/30 rounded-lg flex items-center justify-center opacity-75">
                  <div className="w-6 h-5 border-t border-b border-amber-900/40"></div>
                </div>
              </div>
            </div>

            {/* Bottom Row: Contactless Chip & Validity Tags */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0"></div>
                <span className="text-[9px] sm:text-[10px] font-mono-code font-bold text-slate-300 tracking-wider truncate">
                  NFC RFID: {user.nfcCardNumber || '• • • • 4921'}
                </span>
              </div>

              <div className="flex items-center gap-3 text-right shrink-0">
                <div>
                  <span className="text-[8px] sm:text-[9px] uppercase tracking-widest text-slate-400 font-bold block">
                    Category Code
                  </span>
                  <span className="text-[11px] sm:text-xs font-bold font-mono-code text-indigo-300">
                    {isHosteler ? 'HST-DORM' : 'DYS-PASS'}
                  </span>
                </div>
                <div>
                  <span className="text-[8px] sm:text-[9px] uppercase tracking-widest text-slate-400 font-bold block">
                    Valid Through
                  </span>
                  <p className="text-[11px] sm:text-sm font-bold text-slate-200 font-mono-code">
                    {user.validThru}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ================= BACK OF CARD ================= */}
          <div
            className="w-full min-h-[300px] sm:min-h-[330px] md:min-h-[340px] rounded-3xl p-5 sm:p-6 md:p-7 overflow-hidden flex flex-col justify-between [transform:rotateY(180deg)] [backface-visibility:hidden] shadow-2xl border border-slate-700/70 bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 text-white absolute inset-0"
          >
            {/* Magnetic Stripe */}
            <div className="-mx-7 -mt-2 h-11 bg-slate-950 border-y border-slate-800 flex items-center justify-between px-7">
              <span className="text-[10px] font-mono-code font-bold text-indigo-400 uppercase">
                {categoryLabel} STUDENT PASS
              </span>
              <span className="text-[9px] font-mono-code text-slate-500 tracking-widest hidden sm:inline">
                ISO/IEC 7810 ID-1 STANDARD • APEX FINTECH SECURE
              </span>
            </div>

            {/* Address & Category Residence/Transit Information */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 my-auto py-2">
              {/* Student Residential / Hostel or Transit Information */}
              <div className="bg-slate-900/90 p-3.5 rounded-2xl border border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1.5 text-indigo-400 text-xs font-bold">
                      <MapPin className="w-4 h-4 text-indigo-400 shrink-0" />
                      <span>Permanent Residence</span>
                    </div>
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.2 rounded uppercase ${
                        isHosteler ? 'bg-purple-950 text-purple-300' : 'bg-amber-950 text-amber-300'
                      }`}
                    >
                      {categoryLabel}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-200 leading-snug">
                    {user.permanentAddress}
                  </p>
                </div>

                <div className="mt-2 pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                  {isHosteler ? (
                    <>
                      <span className="text-purple-300 font-medium flex items-center gap-1 text-[11px]">
                        <Home className="w-3.5 h-3.5" /> Campus Dorm:
                      </span>
                      <span className="font-mono-code text-white font-bold">{user.dormRoom}</span>
                    </>
                  ) : (
                    <>
                      <span className="text-amber-300 font-medium flex items-center gap-1 text-[11px]">
                        <Bus className="w-3.5 h-3.5" /> Bus Route:
                      </span>
                      <span className="font-mono-code text-white font-bold">{user.busRouteNumber}</span>
                    </>
                  )}
                </div>
              </div>

              {/* 24/7 Campus Emergency & Student ID */}
              <div className="bg-slate-900/90 p-3.5 rounded-2xl border border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-rose-400 text-xs font-bold mb-1.5">
                    <PhoneCall className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>24/7 Campus Police & Medical</span>
                  </div>
                  <p className="text-xs font-mono-code font-bold text-rose-300">ext. 911 / (555) 019-2831</p>
                  <p className="text-[11px] text-slate-400 mt-1">Student Safety & Emergency Dispatch</p>
                </div>

                <div className="mt-2 pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <span>Student ID:</span>
                  <span className="font-mono-code text-white font-bold">{user.id}</span>
                </div>
              </div>
            </div>

            {/* Disclaimer & Chip serial */}
            <div className="text-[10px] text-slate-400 leading-relaxed border-t border-slate-800 pt-2.5 flex items-center justify-between">
              <p className="truncate mr-2">Property of Apex State University. If found, drop in any campus postbox.</p>
              <span className="text-indigo-400 font-mono-code text-xs font-bold shrink-0">
                Chip: {user.nfcCardNumber}
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
