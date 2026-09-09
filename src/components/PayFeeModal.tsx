import React, { useState } from 'react';
import { useWallet } from '../context/WalletContext';
import {
  X,
  CreditCard,
  Building2,
  CheckCircle2,
  AlertCircle,
  QrCode,
  ShieldCheck,
  Receipt,
  GraduationCap,
  Home,
  Bus,
  Lock,
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const PayFeeModal: React.FC = () => {
  const {
    selectedFeeToPay,
    setSelectedFeeToPay,
    isPayFeeModalOpen,
    setIsPayFeeModalOpen,
    balances,
    payFee,
    user,
    triggerHapticFeedback,
    setIsRechargeQrModalOpen,
  } = useWallet();

  const [paymentMethod, setPaymentMethod] = useState<'univault_cash' | 'upi_direct'>('univault_cash');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isPayFeeModalOpen || !selectedFeeToPay) return null;

  const hasEnoughCash = balances.cash >= selectedFeeToPay.amount;

  const handleClose = () => {
    setIsPayFeeModalOpen(false);
    setSelectedFeeToPay(null);
    setIsSuccess(false);
    setIsProcessing(false);
  };

  const handleExecutePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    triggerHapticFeedback();

    if (paymentMethod === 'univault_cash' && !hasEnoughCash) {
      return;
    }

    setIsProcessing(true);

    try {
      const success = await payFee(selectedFeeToPay.id, paymentMethod);
      if (success) {
        setIsSuccess(true);
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#4F46E5', '#10B981', '#F59E0B'],
          });
        } catch {
          // Safe ignore
        }
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const getCategoryIcon = () => {
    switch (selectedFeeToPay.feeType) {
      case 'tuition':
        return <GraduationCap className="w-5 h-5 text-indigo-400" />;
      case 'hostel':
        return <Home className="w-5 h-5 text-purple-400" />;
      case 'transportation':
        return <Bus className="w-5 h-5 text-amber-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
              {getCategoryIcon()}
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                {isSuccess ? 'Fee Payment Complete' : 'Pay Campus Fee'}
              </h2>
              <p className="text-[11px] text-slate-400 font-mono-code">
                Bursar Office • Apex State University
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSuccess ? (
          <div className="py-6 text-center space-y-4 animate-in zoom-in-95">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 block">
                Official Fee Receipt Generated
              </span>
              <h3 className="text-xl font-black text-white mt-1">
                ₹{(selectedFeeToPay?.amount ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })} Paid
              </h3>
              <p className="text-xs text-slate-300 mt-1 max-w-xs mx-auto">
                {selectedFeeToPay.title} ({selectedFeeToPay.term})
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-left text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Student Name:</span>
                <span className="font-bold text-white">{user.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Student Roll No:</span>
                <span className="font-mono-code text-white">{user.id}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Fee Category:</span>
                <span className="font-bold text-indigo-300 capitalize">{selectedFeeToPay.feeType} Fee</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Payment Channel:</span>
                <span className="font-mono-code text-emerald-400">
                  {paymentMethod === 'univault_cash' ? 'UniVault Cash' : 'UPI Direct'}
                </span>
              </div>
            </div>

            <button
              onClick={handleClose}
              className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
            >
              Done & View Updated Ledger
            </button>
          </div>
        ) : (
          <form onSubmit={handleExecutePayment} className="space-y-4 pt-4">
            {/* Fee Item Overview Box */}
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 inline-block mb-1">
                    {selectedFeeToPay.feeType.toUpperCase()} FEE
                  </span>
                  <h3 className="text-sm font-bold text-white leading-snug">{selectedFeeToPay.title}</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">{selectedFeeToPay.term} • Due: {selectedFeeToPay.dueDate}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400 block">Total Payable</span>
                  <span className="text-base sm:text-lg font-black font-mono-code text-white">
                    ₹{(selectedFeeToPay?.amount ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Fee Breakdown Pill List */}
              <div className="pt-2 border-t border-slate-800/80 space-y-1.5 text-[11px]">
                {selectedFeeToPay.breakdown.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-slate-300">
                    <span className="text-slate-400 truncate pr-2">• {item.label}</span>
                    <span className="font-mono-code text-slate-200 shrink-0">
                      ₹{(item.amount ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 block">Select Payment Channel</label>
              <div className="grid grid-cols-2 gap-2">
                {/* Method 1: UniVault Cash */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('univault_cash')}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    paymentMethod === 'univault_cash'
                      ? 'bg-indigo-950/60 border-indigo-500 ring-1 ring-indigo-500'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-white">UniVault Cash</span>
                    <CreditCard className="w-4 h-4 text-emerald-400" />
                  </div>
                  <p className="text-[11px] font-mono-code text-slate-300">
                    Balance: ₹{(balances?.cash ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </p>
                  {!hasEnoughCash && (
                    <span className="text-[10px] text-rose-400 font-medium block mt-0.5">
                      Short by ₹{(selectedFeeToPay.amount - (balances?.cash ?? 0)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  )}
                </button>

                {/* Method 2: UPI Direct / NetBanking */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi_direct')}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    paymentMethod === 'upi_direct'
                      ? 'bg-emerald-950/60 border-emerald-500 ring-1 ring-emerald-500'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-white">UPI / NetBanking</span>
                    <QrCode className="w-4 h-4 text-emerald-400" />
                  </div>
                  <p className="text-[11px] text-slate-300">GPay, PhonePe, Cards</p>
                  <span className="text-[10px] text-emerald-400 font-medium block mt-0.5">Instant Clearance</span>
                </button>
              </div>
            </div>

            {/* Quick Recharge CTA if insufficient cash */}
            {paymentMethod === 'univault_cash' && !hasEnoughCash && (
              <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-800/60 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="text-[11px] text-amber-200">
                    Insufficient cash balance for 1-tap clearance.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    setIsRechargeQrModalOpen(true);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 font-bold text-[10px] hover:bg-amber-400 transition-colors shrink-0"
                >
                  Recharge via QR
                </button>
              </div>
            )}

            {/* Submit CTA */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isProcessing || (paymentMethod === 'univault_cash' && !hasEnoughCash)}
                className={`w-full py-3.5 rounded-2xl font-bold text-xs sm:text-sm shadow-xl transition-all flex items-center justify-center gap-2 ${
                  !isProcessing && (paymentMethod === 'upi_direct' || hasEnoughCash)
                    ? 'bg-gradient-to-r from-indigo-600 via-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white shadow-indigo-600/30 cursor-pointer active:scale-98'
                    : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed opacity-60'
                }`}
              >
                {isProcessing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Processing Secure Payment with Bursar Office...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>
                      Authorize Payment of ₹{(selectedFeeToPay?.amount ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
