import React, { useState } from 'react';
import { useWallet } from '../context/WalletContext';
import {
  QrCode,
  X,
  Copy,
  Check,
  Zap,
  ArrowDownCircle,
  Smartphone,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const RechargeQrModal: React.FC = () => {
  const {
    user,
    isRechargeQrModalOpen,
    setIsRechargeQrModalOpen,
    topUpWallet,
    triggerHapticFeedback,
    addToast,
  } = useWallet();

  const [selectedAmount, setSelectedAmount] = useState<number>(500);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [isCopied, setIsCopied] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isRechargeQrModalOpen) return null;

  const currentAmount = customAmount ? parseFloat(customAmount) || 0 : selectedAmount;
  const upiId = `${user.name.toLowerCase().replace(/\s+/g, '.')}@univault`;

  const PRESETS = [200, 500, 1000, 2000, 5000];

  const handleCopyUpi = () => {
    triggerHapticFeedback();
    navigator.clipboard?.writeText(upiId);
    setIsCopied(true);
    addToast('UPI ID Copied', `${upiId} copied to clipboard`, 'info');
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleSimulatePayment = () => {
    if (currentAmount <= 0) {
      addToast('Invalid Amount', 'Please select or enter a recharge amount.', 'error');
      return;
    }
    triggerHapticFeedback();
    setIsProcessing(true);

    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
      topUpWallet(currentAmount, 'cash', 'UPI QR Scan');

      setTimeout(() => {
        setIsSuccess(false);
        setIsRechargeQrModalOpen(false);
      }, 1600);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <QrCode className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">Recharge Wallet by QR</h3>
              <p className="text-[10px] text-slate-400">Scan using any UPI App (GPay, PhonePe, Paytm)</p>
            </div>
          </div>

          <button
            onClick={() => setIsRechargeQrModalOpen(false)}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-5 sm:p-6 flex flex-col items-center">
          {/* Amount Presets */}
          <div className="w-full mb-4">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2 block">
              Select Recharge Amount (₹)
            </label>
            <div className="grid grid-cols-5 gap-1.5 mb-2.5">
              {PRESETS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => {
                    triggerHapticFeedback();
                    setSelectedAmount(amt);
                    setCustomAmount('');
                  }}
                  className={`py-2 px-1 text-center rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    !customAmount && selectedAmount === amt
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30 ring-1 ring-emerald-400'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700/80 border border-slate-700/60'
                  }`}
                >
                  ₹{amt}
                </button>
              ))}
            </div>

            {/* Custom Amount input */}
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400 font-mono-code">
                ₹
              </span>
              <input
                type="number"
                min="10"
                max="50000"
                placeholder="Or enter custom amount..."
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-700/80 focus:border-emerald-500 rounded-xl pl-8 pr-4 py-2 text-xs font-medium text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all font-mono-code"
              />
            </div>
          </div>

          {/* QR Code Card */}
          <div className="relative bg-white p-4 sm:p-5 rounded-2xl shadow-xl flex flex-col items-center border-4 border-slate-800">
            {/* Ambient scanning laser bar effect */}
            <div className="relative w-48 h-48 sm:w-52 sm:h-52 bg-white flex items-center justify-center overflow-hidden">
              <svg
                viewBox="0 0 200 200"
                className="w-full h-full text-slate-900"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* 3 Large Corner Position Detection Patterns */}
                <rect x="15" y="15" width="45" height="45" fill="none" stroke="currentColor" strokeWidth="6" rx="4" />
                <rect x="25" y="25" width="25" height="25" fill="currentColor" rx="2" />

                <rect x="140" y="15" width="45" height="45" fill="none" stroke="currentColor" strokeWidth="6" rx="4" />
                <rect x="150" y="25" width="25" height="25" fill="currentColor" rx="2" />

                <rect x="15" y="140" width="45" height="45" fill="none" stroke="currentColor" strokeWidth="6" rx="4" />
                <rect x="25" y="150" width="25" height="25" fill="currentColor" rx="2" />

                {/* Simulated high-density QR modules */}
                <g fill="currentColor">
                  {/* Top-center sync row */}
                  <rect x="75" y="20" width="8" height="8" rx="1" />
                  <rect x="90" y="20" width="8" height="8" rx="1" />
                  <rect x="105" y="20" width="8" height="8" rx="1" />
                  <rect x="120" y="20" width="8" height="8" rx="1" />
                  <rect x="80" y="35" width="8" height="8" rx="1" />
                  <rect x="100" y="35" width="8" height="8" rx="1" />
                  <rect x="115" y="35" width="8" height="8" rx="1" />

                  {/* Center data grid */}
                  <rect x="25" y="75" width="8" height="8" rx="1" />
                  <rect x="40" y="80" width="8" height="8" rx="1" />
                  <rect x="55" y="70" width="8" height="8" rx="1" />
                  <rect x="70" y="70" width="8" height="8" rx="1" />
                  <rect x="85" y="80" width="8" height="8" rx="1" />
                  <rect x="105" y="70" width="8" height="8" rx="1" />
                  <rect x="120" y="80" width="8" height="8" rx="1" />
                  <rect x="135" y="70" width="8" height="8" rx="1" />
                  <rect x="150" y="75" width="8" height="8" rx="1" />
                  <rect x="165" y="85" width="8" height="8" rx="1" />

                  <rect x="20" y="95" width="8" height="8" rx="1" />
                  <rect x="40" y="105" width="8" height="8" rx="1" />
                  <rect x="60" y="95" width="8" height="8" rx="1" />
                  <rect x="75" y="110" width="8" height="8" rx="1" />
                  <rect x="120" y="95" width="8" height="8" rx="1" />
                  <rect x="140" y="105" width="8" height="8" rx="1" />
                  <rect x="160" y="115" width="8" height="8" rx="1" />

                  <rect x="25" y="120" width="8" height="8" rx="1" />
                  <rect x="45" y="125" width="8" height="8" rx="1" />
                  <rect x="65" y="115" width="8" height="8" rx="1" />

                  {/* Bottom-right data modules */}
                  <rect x="75" y="145" width="8" height="8" rx="1" />
                  <rect x="90" y="140" width="8" height="8" rx="1" />
                  <rect x="110" y="145" width="8" height="8" rx="1" />
                  <rect x="125" y="140" width="8" height="8" rx="1" />
                  <rect x="140" y="145" width="8" height="8" rx="1" />
                  <rect x="160" y="140" width="8" height="8" rx="1" />
                  <rect x="80" y="165" width="8" height="8" rx="1" />
                  <rect x="100" y="160" width="8" height="8" rx="1" />
                  <rect x="120" y="170" width="8" height="8" rx="1" />
                  <rect x="135" y="160" width="8" height="8" rx="1" />
                  <rect x="155" y="170" width="8" height="8" rx="1" />
                </g>

                {/* Center UniVault branding chip in QR code */}
                <rect x="80" y="80" width="40" height="40" fill="white" stroke="#0f172a" strokeWidth="2" rx="6" />
                <circle cx="100" cy="100" r="14" fill="#059669" />
                <path d="M95 100l3 3l7-7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>

              {/* Scanning line animation */}
              <motion.div
                animate={{ y: [-90, 90, -90] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-x-0 h-0.5 bg-emerald-500 shadow-[0_0_8px_#10b981] pointer-events-none"
              />
            </div>

            {/* UPI & App logos */}
            <div className="mt-3 flex items-center justify-center gap-2 text-[10px] font-bold text-slate-800 uppercase tracking-wider">
              <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-300">UPI</span>
              <span className="px-1.5 py-0.5 rounded bg-slate-100 text-indigo-700 border border-slate-300">GPay</span>
              <span className="px-1.5 py-0.5 rounded bg-slate-100 text-purple-700 border border-slate-300">PhonePe</span>
              <span className="px-1.5 py-0.5 rounded bg-slate-100 text-sky-700 border border-slate-300">Paytm</span>
            </div>
          </div>

          {/* Amount Badge */}
          <div className="mt-4 px-4 py-2 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-center">
            <span className="text-[10px] uppercase font-bold text-emerald-300 tracking-wider">
              Recharge Amount to Credit
            </span>
            <div className="text-xl font-black text-white font-mono-code">
              ₹{(currentAmount ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
          </div>

          {/* UPI ID display & copy */}
          <div className="mt-3 w-full flex items-center justify-between px-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-xs">
            <div className="flex items-center gap-2 truncate">
              <Smartphone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="text-slate-400 font-mono-code truncate">{upiId}</span>
            </div>
            <button
              type="button"
              onClick={handleCopyUpi}
              className="flex items-center gap-1 text-[11px] font-bold text-emerald-400 hover:text-emerald-300 px-2 py-0.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {isCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{isCopied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          {/* Simulated Instant Deposit Button */}
          <div className="w-full mt-4 flex flex-col gap-2">
            <button
              type="button"
              disabled={isProcessing || isSuccess}
              onClick={handleSimulatePayment}
              className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer disabled:opacity-75"
            >
              {isProcessing ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                  />
                  <span>Verifying UPI Payment...</span>
                </>
              ) : isSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>Payment Received & Credited!</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 fill-current" />
                  <span>Simulate QR Payment Received (₹{currentAmount})</span>
                </>
              )}
            </button>

            <p className="text-[10px] text-center text-slate-500">
              Instant 24/7 instant deposit • Directly credited to UniVault Cash balance
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
