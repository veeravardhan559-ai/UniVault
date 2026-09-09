import React, { useState } from 'react';
import { useWallet } from '../context/WalletContext';
import { PEER_STUDENTS } from '../data/mockData';
import { PeerStudent } from '../types';
import {
  Users2,
  X,
  Plus,
  Check,
  DollarSign,
  Receipt,
  Sparkles,
  AlertCircle,
  Share2,
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const SplitBillModal: React.FC = () => {
  const {
    isSplitBillModalOpen,
    setIsSplitBillModalOpen,
    user,
    balances,
    splitBillWithGroup,
    triggerHapticFeedback,
  } = useWallet();

  const [billTitle, setBillTitle] = useState('Quad Pizza & Chai Party');
  const [totalAmount, setTotalAmount] = useState('750.00');
  const [selectedPeers, setSelectedPeers] = useState<PeerStudent[]>([
    PEER_STUDENTS[0], // Maya Lin
    PEER_STUDENTS[1], // Jordan Hayes
  ]);
  const [payMyShareNow, setPayMyShareNow] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isSplitBillModalOpen) return null;

  const totalPeople = selectedPeers.length + 1; // peers + self
  const parsedTotal = parseFloat(totalAmount) || 0;
  const splitShare = totalPeople > 0 ? parsedTotal / totalPeople : 0;

  const togglePeer = (peer: PeerStudent) => {
    triggerHapticFeedback();
    if (selectedPeers.some((p) => p.id === peer.id)) {
      if (selectedPeers.length === 1) {
        setErrorMsg('Select at least one classmate to split the bill with.');
        return;
      }
      setSelectedPeers((prev) => prev.filter((p) => p.id !== peer.id));
      setErrorMsg(null);
    } else {
      setSelectedPeers((prev) => [...prev, peer]);
      setErrorMsg(null);
    }
  };

  const handleGenerateSplit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHapticFeedback();
    setErrorMsg(null);

    if (parsedTotal <= 0) {
      setErrorMsg('Please enter a valid bill total.');
      return;
    }

    if (selectedPeers.length === 0) {
      setErrorMsg('Please choose at least one classmate.');
      return;
    }

    const success = splitBillWithGroup(
      billTitle,
      parsedTotal,
      selectedPeers,
      payMyShareNow
    );

    if (success) {
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
        });
      } catch {}
      setIsSplitBillModalOpen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center border border-purple-500/30">
              <Users2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">Campus Bill Splitter</h3>
              <p className="text-[10px] text-slate-400">Equal Roommate & Project Splits</p>
            </div>
          </div>

          <button
            onClick={() => setIsSplitBillModalOpen(false)}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleGenerateSplit} className="p-5 overflow-y-auto space-y-4">
          {/* Bill Title & Total */}
          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Bill Description / Occasion:
              </label>
              <div className="relative">
                <Receipt className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={billTitle}
                  onChange={(e) => setBillTitle(e.target.value)}
                  placeholder="e.g. Late Night Pizza, Uber to Airport, Groceries..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Total Bill Amount (₹ INR):
              </label>
              <div className="relative">
                <span className="text-base font-bold text-slate-400 absolute left-3 top-1/2 -translate-y-1/2">
                  ₹
                </span>
                <input
                  type="number"
                  step="10.00"
                  min="1.00"
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-lg font-bold font-mono-code text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Split Per Person Result Card */}
          <div className="bg-gradient-to-br from-indigo-950/60 to-purple-950/40 p-4 rounded-2xl border border-indigo-500/40 text-center">
            <span className="text-[11px] uppercase tracking-wider text-indigo-300 font-semibold">
              Split Equally Among {totalPeople} People
            </span>
            <div className="text-3xl font-black text-white font-mono-code mt-1 tracking-tight">
              ₹{splitShare.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              <span className="text-xs text-slate-400 font-sans font-medium ml-1">/ each</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              You ({user.name}) + {selectedPeers.length} classmate{selectedPeers.length > 1 ? 's' : ''}
            </p>
          </div>

          {/* Classmates Selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Select Classmates in Group:
              </label>
              <span className="text-[11px] text-indigo-400">
                {selectedPeers.length} selected
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {PEER_STUDENTS.map((peer) => {
                const isSelected = selectedPeers.some((p) => p.id === peer.id);
                return (
                  <button
                    key={peer.id}
                    type="button"
                    onClick={() => togglePeer(peer)}
                    className={`flex items-center gap-2 p-2 rounded-xl text-left border transition-all ${
                      isSelected
                        ? 'bg-purple-950/60 border-purple-500/80 text-white ring-1 ring-purple-500/50'
                        : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <img
                      src={peer.avatar}
                      alt={peer.name}
                      className="w-7 h-7 rounded-lg object-cover ring-1 ring-slate-700"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-white truncate leading-tight">
                        {peer.name}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono-code truncate">
                        {peer.studentId}
                      </div>
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 text-purple-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pay share now checkbox */}
          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 flex items-start sm:items-center justify-between">
            <div className="flex items-start sm:items-center gap-2">
              <input
                type="checkbox"
                id="payMyShare"
                checked={payMyShareNow}
                onChange={(e) => setPayMyShareNow(e.target.checked)}
                className="w-4 h-4 mt-0.5 sm:mt-0 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-900 border-slate-700 shrink-0"
              />
              <label htmlFor="payMyShare" className="text-xs text-slate-300 font-medium cursor-pointer leading-snug">
                Auto-deduct my share (₹{splitShare.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}) from UniVault Cash
              </label>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-800/80 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span className="break-words">{errorMsg}</span>
            </div>
          )}

          <div className="pt-1">
            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-purple-600/30 transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span className="truncate">Dispatch Split • ₹{splitShare.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/person</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
