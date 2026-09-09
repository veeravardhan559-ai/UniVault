import React, { useState } from 'react';
import { useWallet } from '../context/WalletContext';
import { PEER_STUDENTS } from '../data/mockData';
import { PeerStudent } from '../types';
import {
  ArrowLeftRight,
  X,
  Search,
  Check,
  Send,
  Sparkles,
  AlertCircle,
  MessageSquare,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const TransferModal: React.FC = () => {
  const {
    isTransferModalOpen,
    setIsTransferModalOpen,
    balances,
    transferMoney,
    setSelectedReceiptTx,
    transactions,
    triggerHapticFeedback,
  } = useWallet();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<PeerStudent | null>(PEER_STUDENTS[0]);
  const [amount, setAmount] = useState<string>('150.00');
  const [note, setNote] = useState<string>('Lab snack reimbursement');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isTransferModalOpen) return null;

  const presetAmounts = ['50.00', '100.00', '200.00', '500.00'];

  const filteredPeers = PEER_STUDENTS.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.studentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSendTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHapticFeedback();
    setErrorMsg(null);

    if (!selectedStudent) {
      setErrorMsg('Please select a student recipient.');
      return;
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setErrorMsg('Please enter a valid transfer amount.');
      return;
    }

    if (numAmount > (balances?.cash ?? 0)) {
      setErrorMsg(`Insufficient UniVault Cash (₹${(balances?.cash ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })} available).`);
      return;
    }

    setIsProcessing(true);

    setTimeout(() => {
      setIsProcessing(false);
      const success = transferMoney(selectedStudent, numAmount, note);
      if (success) {
        try {
          confetti({
            particleCount: 60,
            spread: 55,
            origin: { y: 0.6 },
            colors: ['#4F46E5', '#3B82F6', '#10B981'],
          });
        } catch {}

        setIsTransferModalOpen(false);
        // Find latest created transfer transaction to display receipt
        const latest = transactions[0];
        if (latest) {
          setSelectedReceiptTx(latest);
        }
      }
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
              <ArrowLeftRight className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">Peer-to-Peer Transfer</h3>
              <p className="text-[10px] text-slate-400">Zero-Fee Campus Network</p>
            </div>
          </div>

          <button
            onClick={() => setIsTransferModalOpen(false)}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSendTransfer} className="p-5 overflow-y-auto space-y-4">
          {/* Cash Balance Banner */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-indigo-950/40 border border-indigo-800/50">
            <div className="flex items-center gap-2">
              <Wallet className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-semibold text-slate-300">UniVault Cash Balance:</span>
            </div>
            <span className="text-xs font-bold text-white font-mono-code">
              ₹{(balances?.cash ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          {/* Recipient Selection */}
          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              Search Student / Select Classmate:
            </label>

            {/* Search Input */}
            <div className="relative mb-2">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by name, ID (e.g. STU-2026), or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Student List Chips */}
            <div className="grid grid-cols-1 gap-1.5 max-h-36 overflow-y-auto pr-1">
              {filteredPeers.map((student) => {
                const isSelected = selectedStudent?.id === student.id;
                return (
                  <button
                    key={student.id}
                    type="button"
                    onClick={() => {
                      triggerHapticFeedback();
                      setSelectedStudent(student);
                    }}
                    className={`flex items-center justify-between p-2 rounded-xl text-left transition-all ${
                      isSelected
                        ? 'bg-indigo-600/30 border border-indigo-500 text-white ring-1 ring-indigo-500'
                        : 'bg-slate-950/50 border border-slate-800/80 text-slate-300 hover:border-slate-700 hover:bg-slate-850'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={student.avatar}
                        alt={student.name}
                        className="w-7 h-7 rounded-lg object-cover ring-1 ring-slate-700"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate leading-tight">{student.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono-code truncate">
                          {student.studentId} • {student.department}
                        </div>
                      </div>
                    </div>

                    {isSelected && <Check className="w-4 h-4 text-emerald-400 shrink-0 mr-1" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Amount input & presets */}
          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              Transfer Amount (₹ INR):
            </label>
            <div className="relative mb-2">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg font-bold text-slate-400">
                ₹
              </span>
              <input
                type="number"
                step="10.00"
                min="1.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-lg font-bold font-mono-code text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Quick preset buttons */}
            <div className="grid grid-cols-4 gap-2">
              {presetAmounts.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    triggerHapticFeedback();
                    setAmount(preset);
                  }}
                  className={`py-1.5 rounded-lg text-xs font-bold transition-colors ${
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

          {/* Memo / Note input */}
          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Add Note (Optional):
            </label>
            <div className="relative">
              <MessageSquare className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="e.g. Textbook split, coffee, hackathon snacks..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-800/80 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Submit Action */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isProcessing}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>
                {isProcessing
                  ? 'Transmitting Transfer...'
                  : `Send ₹${parseFloat(amount || '0').toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} to ${selectedStudent?.name || 'Student'}`}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
