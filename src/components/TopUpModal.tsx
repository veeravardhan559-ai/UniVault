import React, { useState } from 'react';
import { useWallet } from '../context/WalletContext';
import {
  PlusCircle,
  X,
  Wallet,
  CreditCard,
  Building,
  Smartphone,
  Check,
  ShieldCheck,
  Sparkles,
  QrCode,
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const TopUpModal: React.FC = () => {
  const {
    isTopUpModalOpen,
    setIsTopUpModalOpen,
    setIsRechargeQrModalOpen,
    topUpWallet,
    triggerHapticFeedback,
    balances,
  } = useWallet();

  const [amount, setAmount] = useState<string>('500.00');
  const [selectedMethod, setSelectedMethod] = useState<string>('debit');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isTopUpModalOpen) return null;

  const presets = ['200.00', '500.00', '1000.00', '2000.00'];

  const paymentMethods = [
    {
      id: 'debit',
      title: 'UPI / Linked Bank Debit Card',
      desc: 'HDFC / SBI / ICICI •••• 4921',
      icon: CreditCard,
    },
    {
      id: 'mobile_pay',
      title: 'Google Pay / PhonePe / Paytm',
      desc: 'Instant UPI biometric top-up',
      icon: Smartphone,
    },
    {
      id: 'bursar',
      title: 'Scholarship / Campus Bursar',
      desc: 'Semester Student Aid Direct Deposit',
      icon: Building,
    },
  ];

  const handleTopUp = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHapticFeedback();
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) return;

    setIsProcessing(true);
    const methodObj = paymentMethods.find((m) => m.id === selectedMethod);
    const methodName = methodObj ? methodObj.title : 'Card Deposit';

    setTimeout(() => {
      setIsProcessing(false);
      topUpWallet(numAmount, 'cash', methodName);
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#4F46E5', '#10B981'],
        });
      } catch {}
      setIsTopUpModalOpen(false);
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <PlusCircle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">Add UniVault Funds</h3>
              <p className="text-[10px] text-slate-400">Instant Wallet Deposit (₹ INR)</p>
            </div>
          </div>

          <button
            onClick={() => setIsTopUpModalOpen(false)}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleTopUp} className="p-5 overflow-y-auto space-y-4">
          {/* Quick QR Recharge Shortcut Banner */}
          <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-950/50 to-teal-950/40 border border-emerald-500/30 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <QrCode className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold text-white block">Recharge with QR Code</span>
                <span className="text-[10px] text-slate-400 block truncate">Scan from any UPI app to deposit</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                triggerHapticFeedback();
                setIsTopUpModalOpen(false);
                setIsRechargeQrModalOpen(true);
              }}
              className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold shrink-0 transition-colors cursor-pointer"
            >
              Open QR
            </button>
          </div>

          {/* Unified UniVault Cash Target Info */}
          <div className="p-3 rounded-2xl bg-indigo-950/40 border border-indigo-500/30 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wallet className="w-4 h-4 text-emerald-400" />
              <div>
                <span className="text-xs font-bold text-white block">Destination: UniVault Cash</span>
                <span className="text-[10px] text-slate-400 block">Current balance: ₹{(balances?.cash ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              Unified
            </span>
          </div>

          {/* Amount input & presets */}
          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              Deposit Amount (₹ INR):
            </label>
            <div className="relative mb-2">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg font-bold text-slate-400">
                ₹
              </span>
              <input
                type="number"
                step="50.00"
                min="10.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xl font-bold font-mono-code text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-4 gap-2">
              {presets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    triggerHapticFeedback();
                    setAmount(preset);
                  }}
                  className={`py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    amount === preset
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-950 text-slate-300 border border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  ₹{preset}
                </button>
              ))}
            </div>
          </div>

          {/* Payment Method Selection */}
          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              Payment Source:
            </label>
            <div className="space-y-2">
              {paymentMethods.map((method) => {
                const isSelected = selectedMethod === method.id;
                const Icon = method.icon;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => {
                      triggerHapticFeedback();
                      setSelectedMethod(method.id);
                    }}
                    className={`w-full flex items-center justify-between p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-600/20 border-indigo-500 text-white ring-1 ring-indigo-500'
                        : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700 hover:bg-slate-850'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                          isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">{method.title}</div>
                        <div className="text-[10px] text-slate-400">{method.desc}</div>
                      </div>
                    </div>

                    {isSelected && <Check className="w-4 h-4 text-emerald-400" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Security badge */}
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Bank-grade 256-bit encryption with university bursar audit trail.</span>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isProcessing}
            className="w-full py-3 rounded-2xl font-bold text-sm bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-600/30 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {isProcessing ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Confirm ₹{amount} Deposit</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
