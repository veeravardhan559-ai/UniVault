import React, { useState, useEffect, useRef } from 'react';
import { useWallet } from '../context/WalletContext';
import { CAMPUS_MERCHANTS } from '../data/mockData';
import {
  ScanLine,
  X,
  Flashlight,
  Camera,
  CheckCircle2,
  Lock,
  ScanFace,
  Utensils,
  Wallet,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  HelpCircle,
  Users,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { WalletType } from '../types';

export const ScannerPayModal: React.FC = () => {
  const {
    isScannerOpen,
    setIsScannerOpen,
    preselectedMerchantName,
    setPreselectedMerchantName,
    balances,
    payMerchant,
    setSelectedReceiptTx,
    setIsSplitBillModalOpen,
    triggerHapticFeedback,
  } = useWallet();

  // Selected merchant for the simulated scanner
  const [selectedMerchantId, setSelectedMerchantId] = useState<string>(() => {
    return CAMPUS_MERCHANTS[0].id;
  });

  const [step, setStep] = useState<'scanning' | 'confirm' | 'authorizing'>('scanning');
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [selectedWallet, setSelectedWallet] = useState<WalletType>('credits');
  const [paymentAmount, setPaymentAmount] = useState<string>('145.00');
  const [pin, setPin] = useState<string>('');
  const [isFaceIdActive, setIsFaceIdActive] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // When opened with a preselected merchant from directory
  useEffect(() => {
    if (preselectedMerchantName) {
      const match = CAMPUS_MERCHANTS.find((m) => m.name === preselectedMerchantName);
      if (match) {
        setSelectedMerchantId(match.id);
        setPaymentAmount(match.recommendedPrice ? match.recommendedPrice.toFixed(2) : '120.00');
        setSelectedWallet(match.acceptsMealPlan ? 'credits' : 'cash');
        setStep('confirm');
      }
    }
  }, [preselectedMerchantName]);

  const currentMerchant =
    CAMPUS_MERCHANTS.find((m) => m.id === selectedMerchantId) || CAMPUS_MERCHANTS[0];

  const handleSimulateScan = () => {
    triggerHapticFeedback();
    setPaymentAmount(currentMerchant.recommendedPrice ? currentMerchant.recommendedPrice.toFixed(2) : '145.00');
    setSelectedWallet(currentMerchant.acceptsMealPlan ? 'credits' : 'cash');
    setStep('confirm');
  };

  const handleExecutePayment = (authMethod: 'pin' | 'faceid') => {
    triggerHapticFeedback();
    setPaymentError(null);
    const amountNum = parseFloat(paymentAmount);

    if (isNaN(amountNum) || amountNum <= 0) {
      setPaymentError('Please enter a valid payment amount.');
      return;
    }

    const available = selectedWallet === 'cash' ? (balances?.cash ?? 0) : (balances?.credits ?? 0);
    if (available < amountNum) {
      setPaymentError(
        `Insufficient funds. Available in ${selectedWallet === 'cash' ? 'Cash' : 'Meal Credits'}: ₹${available.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
      );
      return;
    }

    if (authMethod === 'pin' && pin.length < 4) {
      setPaymentError('Please enter your 4 or 6-digit campus security PIN.');
      return;
    }

    if (authMethod === 'faceid') {
      setIsFaceIdActive(true);
    }

    setStep('authorizing');

    setTimeout(() => {
      setIsFaceIdActive(false);
      const category =
        currentMerchant.category === 'Cafes'
          ? 'Food'
          : currentMerchant.category === 'Tech Labs'
          ? 'Printing'
          : currentMerchant.category === 'Dorm Utilities'
          ? 'Laundry'
          : currentMerchant.category === 'Bookstores'
          ? 'Bookstore'
          : 'Food';

      const newTx = payMerchant({
        merchantName: currentMerchant.name,
        amount: amountNum,
        walletSource: selectedWallet,
        category,
        location: currentMerchant.location,
        note: `Instant QR Payment • Register #${Math.floor(1 + Math.random() * 8)}`,
      });

      if (newTx) {
        // Confetti burst
        try {
          confetti({
            particleCount: 80,
            spread: 60,
            origin: { y: 0.6 },
            colors: ['#4F46E5', '#10B981', '#F59E0B'],
          });
        } catch {
          // Safe ignore
        }

        setIsScannerOpen(false);
        setStep('scanning');
        setPin('');
        setPreselectedMerchantName(null);
        setSelectedReceiptTx(newTx);
      } else {
        setStep('confirm');
      }
    }, 1200);
  };

  if (!isScannerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <ScanLine className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">
                {step === 'scanning' ? 'Campus QR Scanner' : 'Payment Authorization'}
              </h3>
              <p className="text-[10px] text-slate-400">UniVault Instant POS</p>
            </div>
          </div>

          <button
            onClick={() => {
              setIsScannerOpen(false);
              setStep('scanning');
              setPreselectedMerchantName(null);
            }}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {step === 'scanning' && (
            <div className="space-y-4">
              {/* Camera Viewfinder Mock */}
              <div className="relative w-full aspect-square max-w-[320px] mx-auto rounded-3xl overflow-hidden bg-slate-950 border-2 border-slate-800 flex items-center justify-center shadow-inner">
                {/* Background video simulation graphic */}
                <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-40" />

                {/* Animated laser scan line */}
                <motion.div
                  animate={{ y: [-110, 110, -110] }}
                  transition={{ repeat: Infinity, duration: 2.2, ease: 'linear' }}
                  className="absolute w-4/5 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_#10B981] z-20"
                />

                {/* Corner guide brackets */}
                <div className="absolute inset-8 pointer-events-none">
                  {/* Top-Left */}
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-emerald-400 rounded-tl-xl" />
                  {/* Top-Right */}
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-emerald-400 rounded-tr-xl" />
                  {/* Bottom-Left */}
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-emerald-400 rounded-bl-xl" />
                  {/* Bottom-Right */}
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-emerald-400 rounded-br-xl" />
                </div>

                {/* Centered QR target icon */}
                <div className="flex flex-col items-center justify-center text-center p-4 z-10">
                  <div className="w-16 h-16 rounded-2xl bg-slate-900/90 border border-slate-700 flex items-center justify-center text-slate-300 mb-2 shadow-lg">
                    <ScanLine className="w-8 h-8 text-emerald-400 animate-pulse" />
                  </div>
                  <p className="text-xs font-semibold text-white">Align Campus Register QR</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Dining, Laundry & Bookstore</p>
                </div>

                {/* Viewfinder Controls: Flashlight & Camera switch */}
                <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-3 z-30">
                  <button
                    onClick={() => setFlashlightOn(!flashlightOn)}
                    className={`p-2 rounded-full border transition-all ${
                      flashlightOn
                        ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md shadow-amber-400/40'
                        : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:bg-slate-800'
                    }`}
                    title="Toggle Flashlight"
                  >
                    <Flashlight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Simulated Merchant Selector Dropdown (Crucial requirement from prompt) */}
              <div className="bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800">
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Test Simulated Campus Merchants:
                </label>
                <select
                  value={selectedMerchantId}
                  onChange={(e) => setSelectedMerchantId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-indigo-500"
                >
                  {CAMPUS_MERCHANTS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.acceptsMealPlan ? 'Meal Plan OK' : 'UniVault Cash'})
                    </option>
                  ))}
                </select>

                <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                  <span>Location: {currentMerchant.location}</span>
                  <span className="text-emerald-400 font-semibold font-mono-code">
                    ₹{currentMerchant.recommendedPrice ? currentMerchant.recommendedPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '145.00'}
                  </span>
                </div>
              </div>

              {/* One-tap trigger scan */}
              <button
                onClick={handleSimulateScan}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 transition-all active:scale-95"
              >
                <span>Simulate Scan on Selected Register</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {step === 'confirm' && (
            <div className="space-y-4">
              {/* Merchant Details Card */}
              <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800/60">
                      {currentMerchant.category}
                    </span>
                    <h4 className="text-sm font-bold text-white mt-1.5">{currentMerchant.name}</h4>
                    <p className="text-xs text-slate-400">{currentMerchant.location}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block uppercase">POS Terminal</span>
                    <span className="text-xs font-mono-code text-indigo-400 font-bold">#REG-04</span>
                  </div>
                </div>

                {/* Amount input */}
                <div className="mt-4 pt-3 border-t border-slate-800">
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                    Charge Amount (₹ INR)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg font-bold text-slate-400">
                      ₹
                    </span>
                    <input
                      type="number"
                      step="1.00"
                      min="1.00"
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(e.target.value)}
                      className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xl font-bold font-mono-code text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Wallet Selector */}
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Select Wallet to Deduct From:
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {/* Campus Meal Credits */}
                  <button
                    type="button"
                    onClick={() => setSelectedWallet('credits')}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      selectedWallet === 'credits'
                        ? 'bg-emerald-950/60 border-emerald-500 text-white ring-1 ring-emerald-500 shadow-md shadow-emerald-950/40'
                        : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold mb-1">
                      <Utensils className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Meal Credits</span>
                    </div>
                    <div className="text-sm font-bold text-emerald-400 font-mono-code">
                      ₹{(balances?.credits ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-0.5">Dining & Laundry</span>
                  </button>

                  {/* UniVault Cash */}
                  <button
                    type="button"
                    onClick={() => setSelectedWallet('cash')}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      selectedWallet === 'cash'
                        ? 'bg-indigo-950/60 border-indigo-500 text-white ring-1 ring-indigo-500 shadow-md shadow-indigo-950/40'
                        : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold mb-1">
                      <Wallet className="w-3.5 h-3.5 text-indigo-400" />
                      <span>UniVault Cash</span>
                    </div>
                    <div className="text-sm font-bold text-indigo-300 font-mono-code">
                      ₹{(balances?.cash ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-0.5">Bookstore & Cafes</span>
                  </button>
                </div>
              </div>

              {/* Security PIN input */}
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Enter 6-Digit Wallet Security PIN:
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    maxLength={6}
                    placeholder="• • • • • • (PIN: 123456)"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-center tracking-widest text-sm font-mono-code text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <p className="text-[10px] text-slate-500 mt-1 text-center">
                  Tip: Use default PIN <span className="text-slate-300 font-mono">123456</span> or tap FaceID
                  below
                </p>
              </div>

              {paymentError && (
                <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-800/80 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{paymentError}</span>
                </div>
              )}

              {/* Action Buttons: PIN submit or One-Tap FaceID */}
              <div className="space-y-2 pt-2">
                <button
                  onClick={() => handleExecutePayment('pin')}
                  className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Authorize with PIN (₹{paymentAmount})</span>
                </button>

                <div className="flex items-center gap-2 my-1">
                  <div className="h-px bg-slate-800 flex-1" />
                  <span className="text-[10px] text-slate-500 uppercase">Or Fast Biometric</span>
                  <div className="h-px bg-slate-800 flex-1" />
                </div>

                <button
                  onClick={() => handleExecutePayment('faceid')}
                  className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  <ScanFace className="w-4 h-4 text-emerald-400" />
                  <span>Confirm with FaceID</span>
                </button>

                {/* Split Bill Option available for Canteens, Cafes, or general group dining */}
                {(currentMerchant.category === 'Canteens' || currentMerchant.category === 'Cafes') && (
                  <button
                    type="button"
                    onClick={() => {
                      triggerHapticFeedback();
                      setIsScannerOpen(false);
                      setIsSplitBillModalOpen(true);
                    }}
                    className="w-full mt-2 py-2.5 rounded-xl bg-purple-950/40 hover:bg-purple-900/50 text-purple-300 border border-purple-800/60 font-semibold text-xs flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
                  >
                    <Users className="w-4 h-4 text-purple-400" />
                    <span>Split this Bill with Friends</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {step === 'authorizing' && (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
              <div className="relative">
                <div className="w-20 h-20 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin flex items-center justify-center" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <ShieldCheck className="w-8 h-8 text-indigo-400 animate-pulse" />
                </div>
              </div>

              <div>
                <h4 className="text-base font-bold text-white">
                  {isFaceIdActive ? 'Verifying Student Biometrics...' : 'Cryptographic Handshake...'}
                </h4>
                <p className="text-xs text-slate-400 mt-1">
                  Authenticating with Campus Intranet HSM
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
