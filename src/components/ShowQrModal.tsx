import React, { useState } from 'react';
import { useWallet } from '../context/WalletContext';
import { QrCode, X, Copy, Check, Share2, Shield, DollarSign } from 'lucide-react';

export const ShowQrModal: React.FC = () => {
  const { user, isShowQrOpen, setIsShowQrOpen, addToast, triggerHapticFeedback } = useWallet();
  const [requestedAmount, setRequestedAmount] = useState('');
  const [isCopied, setIsCopied] = useState(false);

  if (!isShowQrOpen) return null;

  const handleCopyId = () => {
    triggerHapticFeedback();
    navigator.clipboard?.writeText(user.id);
    setIsCopied(true);
    addToast('Copied to Clipboard', `Student ID ${user.id} copied.`, 'info');
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleShare = () => {
    triggerHapticFeedback();
    if (navigator.share) {
      navigator
        .share({
          title: `UniVault QR - ${user.name}`,
          text: `Pay ${user.name} (${user.id}) via UniVault Campus Wallet`,
          url: window.location.href,
        })
        .catch(() => {});
    } else {
      handleCopyId();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
              <QrCode className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">Receive Campus Funds</h3>
              <p className="text-[10px] text-slate-400">Personal Receiving QR</p>
            </div>
          </div>

          <button
            onClick={() => setIsShowQrOpen(false)}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col items-center text-center">
          {/* Student Profile Info */}
          <div className="flex items-center gap-3 mb-4">
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="w-12 h-12 rounded-2xl object-cover ring-2 ring-indigo-500/50 shadow-md"
            />
            <div className="text-left">
              <h4 className="text-sm font-bold text-white leading-tight">{user.name}</h4>
              <p className="text-xs text-indigo-400 font-mono-code">{user.id}</p>
              <p className="text-[10px] text-slate-400">{user.department}</p>
            </div>
          </div>

          {/* High-Contrast Crisp QR Code Card */}
          <div className="relative p-4 rounded-3xl bg-white shadow-2xl ring-4 ring-indigo-500/20 my-2">
            {/* SVG Generative QR Matrix representation */}
            <svg
              className="w-52 h-52 text-slate-900"
              viewBox="0 0 200 200"
              fill="currentColor"
            >
              {/* Corner 1 (Top Left) */}
              <rect x="10" y="10" width="50" height="50" rx="6" fill="#0F172A" />
              <rect x="18" y="18" width="34" height="34" rx="3" fill="#FFFFFF" />
              <rect x="26" y="26" width="18" height="18" rx="2" fill="#4F46E5" />

              {/* Corner 2 (Top Right) */}
              <rect x="140" y="10" width="50" height="50" rx="6" fill="#0F172A" />
              <rect x="148" y="18" width="34" height="34" rx="3" fill="#FFFFFF" />
              <rect x="156" y="26" width="18" height="18" rx="2" fill="#4F46E5" />

              {/* Corner 3 (Bottom Left) */}
              <rect x="10" y="140" width="50" height="50" rx="6" fill="#0F172A" />
              <rect x="18" y="148" width="34" height="34" rx="3" fill="#FFFFFF" />
              <rect x="26" y="156" width="18" height="18" rx="2" fill="#4F46E5" />

              {/* Data Pattern Grid */}
              {Array.from({ length: 14 }).map((_, r) =>
                Array.from({ length: 14 }).map((_, c) => {
                  const x = 70 + (c % 7) * 9;
                  const y = 20 + r * 11;
                  const isVisible = (r * 7 + c * 3 + (requestedAmount ? 3 : 1)) % 2 === 0;
                  if (!isVisible) return null;
                  return (
                    <rect
                      key={`${r}-${c}`}
                      x={x}
                      y={y}
                      width="6"
                      height="6"
                      rx="1"
                      fill="#0F172A"
                    />
                  );
                })
              )}

              {/* Bottom right data blocks */}
              {Array.from({ length: 8 }).map((_, r) =>
                Array.from({ length: 8 }).map((_, c) => {
                  const x = 110 + c * 9;
                  const y = 110 + r * 9;
                  if ((r + c) % 2 !== 0) return null;
                  return (
                    <rect
                      key={`br-${r}-${c}`}
                      x={x}
                      y={y}
                      width="6"
                      height="6"
                      rx="1"
                      fill="#0F172A"
                    />
                  );
                })
              )}

              {/* Center UniVault Shield Badge */}
              <circle cx="100" cy="100" r="20" fill="#FFFFFF" />
              <circle cx="100" cy="100" r="16" fill="#4F46E5" />
            </svg>

            {/* University Crest in Center of QR */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-8 h-8 rounded-full bg-indigo-600 border-2 border-white flex items-center justify-center text-white shadow-md">
                <Shield className="w-4 h-4 text-white" />
              </div>
            </div>
          </div>

          {/* Optional Requested Amount toggle */}
          <div className="w-full mt-4 bg-slate-950/70 p-3 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-400 font-medium">Request Specific Amount (₹ INR)</span>
              {requestedAmount && (
                <span className="text-emerald-400 font-bold font-mono-code">
                  ₹{parseFloat(requestedAmount || '0').toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              )}
            </div>
            <div className="relative">
              <span className="text-xs font-bold text-slate-500 absolute left-3 top-1/2 -translate-y-1/2">
                ₹
              </span>
              <input
                type="number"
                placeholder="Optional (e.g. 250.00 for meal split)"
                value={requestedAmount}
                onChange={(e) => setRequestedAmount(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-3 w-full mt-4">
            <button
              onClick={handleCopyId}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 transition-colors"
            >
              {isCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy ID</span>
                </>
              )}
            </button>

            <button
              onClick={handleShare}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/30 transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share QR</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
