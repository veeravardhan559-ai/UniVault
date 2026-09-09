import React from 'react';
import { useWallet } from '../context/WalletContext';
import { Utensils, BookOpen, Shirt, Bus, Pill, ArrowUpRight } from 'lucide-react';

export const SpendingBudgets: React.FC = () => {
  const { balances, studentCategory, user, setActiveTab, triggerHapticFeedback } = useWallet();

  const isHosteler = studentCategory === 'hosteler';
  const foodSpent = balances?.foodBudgetSpent ?? 6200.0;
  const foodTotal = balances?.foodBudgetTotal ?? 9000.0;
  const printUsed = balances?.printingPagesUsed ?? 58;
  const printTotal = balances?.printingPagesTotal ?? 200;
  const laundryCredits = balances?.laundryCreditsLeft ?? 14;
  const medLeft = balances?.medicineAllowanceLeft ?? 1850.0;
  const medTotal = balances?.medicineAllowanceTotal ?? 2500.0;

  const foodPercent = foodTotal > 0 ? Math.min(100, Math.round((foodSpent / foodTotal) * 100)) : 0;
  const printPercent = printTotal > 0 ? Math.min(100, Math.round((printUsed / printTotal) * 100)) : 0;
  const remainingFood = Math.max(0, foodTotal - foodSpent);

  const medPercent = medTotal > 0
    ? Math.min(100, Math.round((medLeft / medTotal) * 100))
    : 100;

  return (
    <div className="w-full bg-slate-900/90 rounded-3xl p-5 sm:p-6 border border-slate-800 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Semester Quota & Services Tracking
          </span>
          <h3 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <span>Live Spending Budgets</span>
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                isHosteler
                  ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                  : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
              }`}
            >
              {isHosteler ? 'Hostler Services' : 'Day Scholar Services'}
            </span>
          </h3>
        </div>
        <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800/60 font-medium">
          September Cycle
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* 1. Canteens Budget (for all) */}
        <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-850 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
                <Utensils className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Canteens</h4>
                <p className="text-[10px] text-slate-400">Cafeteria & Food Courts</p>
              </div>
            </div>
            <span className="text-xs font-bold font-mono-code text-amber-400">
              {foodPercent}%
            </span>
          </div>

          <div className="my-2">
            <div className="flex items-baseline justify-between text-xs mb-1.5">
              <span className="font-bold text-white font-mono-code">
                ₹{foodSpent.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="text-slate-400 text-[11px]">
                of ₹{foodTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} limit
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden p-0.5">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  foodPercent > 85
                    ? 'bg-rose-500'
                    : foodPercent > 65
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
                }`}
                style={{ width: `${foodPercent}%` }}
              />
            </div>
          </div>

          <div className="text-[11px] text-slate-400 flex items-center justify-between pt-1 border-t border-slate-800/60">
            <span>Remaining:</span>
            <span className="font-bold text-emerald-400 font-mono-code">
              ₹{remainingFood.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} left
            </span>
          </div>
        </div>

        {/* 2. Library (for all) */}
        <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-850 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Library</h4>
                <p className="text-[10px] text-slate-400">Digital Access & Print Stns</p>
              </div>
            </div>
            <span className="text-xs font-bold font-mono-code text-indigo-400">
              {printTotal - printUsed} pgs
            </span>
          </div>

          <div className="my-2">
            <div className="flex items-baseline justify-between text-xs mb-1.5">
              <span className="font-bold text-white font-mono-code">
                {printUsed} / {printTotal}
              </span>
              <span className="text-slate-400 text-[11px]">Pages Consumed</span>
            </div>

            <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden p-0.5">
              <div
                className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                style={{ width: `${printPercent}%` }}
              />
            </div>
          </div>

          <div className="text-[11px] text-slate-400 flex items-center justify-between pt-1 border-t border-slate-800/60">
            <span>Library Quota Resets:</span>
            <span className="font-medium text-slate-300">End of Term</span>
          </div>
        </div>

        {/* 3. Dorm Laundry (ONLY for Hostler students) */}
        {isHosteler && (
          <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-850 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center border border-cyan-500/20">
                  <Shirt className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-xs font-bold text-white">Laundry Option</h4>
                    <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300">
                      Hostler Only
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400">{user.dormRoom}</p>
                </div>
              </div>
              <span className="text-xs font-bold font-mono-code text-cyan-400">
                {laundryCredits} loads
              </span>
            </div>

            <div className="my-2">
              <div className="flex items-center gap-1.5 py-1">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-4 flex-1 rounded-sm transition-colors ${
                      i < Math.min(10, laundryCredits)
                        ? 'bg-cyan-500'
                        : 'bg-slate-800'
                    }`}
                    title={`${i + 1} load`}
                  />
                ))}
              </div>
            </div>

            <div className="text-[11px] text-slate-400 flex items-center justify-between pt-1 border-t border-slate-800/60">
              <span>Machine Tap rate:</span>
              <span className="font-semibold text-slate-300">₹50.00 / Cycle</span>
            </div>
          </div>
        )}

        {/* 4. Medicine Option (ONLY for Hostler students) */}
        {isHosteler && (
          <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-850 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center border border-rose-500/20">
                  <Pill className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-xs font-bold text-white">Medicine Option</h4>
                    <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300">
                      Hostler Only
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400">Dorm 24/7 Dispensary</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  triggerHapticFeedback();
                  setActiveTab('medicine');
                }}
                className="text-[10px] font-bold text-rose-400 hover:text-rose-300 flex items-center gap-0.5 cursor-pointer"
              >
                <span>Clinic</span>
                <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>

            <div className="my-2">
              <div className="flex items-baseline justify-between text-xs mb-1.5">
                <span className="font-bold text-white font-mono-code">
                  ₹{medLeft.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-slate-400 text-[11px]">
                  of ₹{medTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })} quota
                </span>
              </div>

              <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full bg-rose-500 transition-all duration-500"
                  style={{ width: `${medPercent}%` }}
                />
              </div>
            </div>

            <div className="text-[11px] text-slate-400 flex items-center justify-between pt-1 border-t border-slate-800/60">
              <span>Emergency Paramedic:</span>
              <span className="font-semibold text-rose-300">Active 24/7</span>
            </div>
          </div>
        )}

        {/* 5. Transportation Pass & Fee (ONLY for Day Scholar students) */}
        {!isHosteler && (
          <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-850 flex flex-col justify-between col-span-1 sm:col-span-2">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
                  <Bus className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-xs font-bold text-white">Transportation Option & Fee</h4>
                    <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300">
                      Day Scholar Only
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400">{user.busRouteNumber || 'Route 14 (Express Transit)'}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  triggerHapticFeedback();
                  setActiveTab('fees');
                }}
                className="text-xs font-bold px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30 flex items-center gap-1 cursor-pointer"
              >
                <span>View Fee</span>
                <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>

            <div className="my-2 grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Boarding Stop</span>
                <span className="font-semibold text-white truncate block">{user.busStop || 'Metro Pillar 240'}</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Daily Shift</span>
                <span className="font-semibold text-amber-400 truncate block">{user.transportShift || '07:30 AM ⇄ 05:30 PM'}</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900 border border-slate-800 col-span-2 sm:col-span-1">
                <span className="text-[10px] text-slate-400 block">Pass Status</span>
                <span className="font-bold text-emerald-400 block">● Active Semester Pass</span>
              </div>
            </div>

            <div className="text-[11px] text-slate-400 flex items-center justify-between pt-1 border-t border-slate-800/60">
              <span>Transit Fee:</span>
              <span className="font-mono-code font-bold text-white">₹14,200 / Sem (All Routes AC)</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

