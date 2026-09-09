import React, { useState } from 'react';
import { useWallet } from '../context/WalletContext';
import {
  HeartPulse,
  Pill,
  ShieldCheck,
  PhoneCall,
  Clock,
  Building2,
  CheckCircle2,
  AlertTriangle,
  Stethoscope,
  Activity,
  Plus,
  ArrowUpRight,
  Info,
  Sparkles,
} from 'lucide-react';

interface MedicineItem {
  id: string;
  name: string;
  category: 'First Aid' | 'Fever & Pain' | 'Digestive' | 'Flu & Allergy' | 'Hydration';
  dosage: string;
  price: number;
  available: boolean;
  requiresPrescription: boolean;
  description: string;
}

const DISPENSARY_MEDICINES: MedicineItem[] = [
  {
    id: 'med-1',
    name: 'Paracetamol 650mg & Pain Relief',
    category: 'Fever & Pain',
    dosage: '10 Tablets Strip',
    price: 35.0,
    available: true,
    requiresPrescription: false,
    description: 'Fast acting fever reducer and headache relief formulated for campus clinic distribution.',
  },
  {
    id: 'med-2',
    name: 'Oral Electrolyte Hydration Salts (ORS)',
    category: 'Hydration',
    dosage: 'Pack of 5 Sachets',
    price: 45.0,
    available: true,
    requiresPrescription: false,
    description: 'WHO-formula electrolyte replacement for dehydration, sports recovery, or fever.',
  },
  {
    id: 'med-3',
    name: 'Emergency First Aid & Antiseptic Bandages',
    category: 'First Aid',
    dosage: '12 Sterile Strips + Betadine',
    price: 65.0,
    available: true,
    requiresPrescription: false,
    description: 'Complete emergency wound care, waterproof bandages and antiseptic swab pads.',
  },
  {
    id: 'med-4',
    name: 'Cetirizine 10mg (Allergy Relief)',
    category: 'Flu & Allergy',
    dosage: '10 Tablets Strip',
    price: 40.0,
    available: true,
    requiresPrescription: false,
    description: 'Antihistamine for seasonal allergies, dust sensitivity, cold and runny nose.',
  },
  {
    id: 'med-5',
    name: 'Antacid Chewable Tablets & Gel',
    category: 'Digestive',
    dosage: 'Strip of 10 Chewables',
    price: 50.0,
    available: true,
    requiresPrescription: false,
    description: 'Instant relief from acidity, heartburn, and dining hall indigestion.',
  },
  {
    id: 'med-6',
    name: 'Herbal Cough Lozenges & Vitamin C',
    category: 'Flu & Allergy',
    dosage: '16 Drops Box',
    price: 60.0,
    available: true,
    requiresPrescription: false,
    description: 'Soothing throat relief and immunity booster for dorm study sessions.',
  },
];

export const MedicineView: React.FC = () => {
  const {
    user,
    balances,
    payMerchant,
    addToast,
    triggerHapticFeedback,
    studentCategory,
    setActiveTab,
  } = useWallet();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isOrdering, setIsOrdering] = useState<string | null>(null);

  // Strictly for hosteler students
  const isHosteler = studentCategory === 'hosteler';

  if (!isHosteler) {
    return (
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-amber-400 mx-auto" />
        <h2 className="text-xl font-bold text-white">Hostler Exclusive Service</h2>
        <p className="text-sm text-slate-400 max-w-md mx-auto">
          The 24/7 Dormitory Medicine & Campus Dispensary service is reserved for residential hostel students. Day scholars should access the Central Outpatient Health Center.
        </p>
        <button
          onClick={() => setActiveTab('dashboard')}
          className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all cursor-pointer"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const filteredMedicines =
    selectedCategory === 'all'
      ? DISPENSARY_MEDICINES
      : DISPENSARY_MEDICINES.filter((m) => m.category === selectedCategory);

  const handleOrderMedicine = async (med: MedicineItem) => {
    triggerHapticFeedback();
    setIsOrdering(med.id);

    try {
      const tx = payMerchant({
        merchantName: `Campus Clinic Dispensary (${med.name})`,
        amount: med.price,
        category: 'Medicine',
        location: 'Kepler Health Center Bay 1',
        note: `Hostel prescription order: ${med.name} (${med.dosage})`,
      });

      if (tx) {
        addToast(
          'Medicine Dispensed',
          `₹${med.price.toFixed(2)} charged. Pick up ${med.name} at Dorm Block B Dispensary Counter.`,
          'success'
        );
      }
    } finally {
      setIsOrdering(null);
    }
  };

  const handleEmergencyCall = () => {
    triggerHapticFeedback();
    addToast(
      'Medical Emergency Alert',
      'Contacting 24/7 Campus Paramedic & Hostel Warden on duty (Tel: 1800-425-9999).',
      'warning'
    );
  };

  return (
    <div className="space-y-6 pb-12" id="medicine-dispensary-view">
      {/* BANNER */}
      <div className="p-5 sm:p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/30">
                Hostel Health & Dispensary
              </span>
              <span className="text-xs text-slate-400 font-mono-code">24/7 Residential Care</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
              <span>Campus Clinic & Medicine</span>
              <HeartPulse className="w-5 h-5 text-rose-400 animate-pulse" />
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Hostel student dispensary portal for instant first aid, OTC fever/cold medicines, and 24/7 dorm emergency paramedic assistance.
            </p>
          </div>

          {/* Emergency Hotline Button */}
          <button
            type="button"
            onClick={handleEmergencyCall}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-bold text-xs shadow-lg shadow-rose-600/30 transition-all cursor-pointer active:scale-95 shrink-0"
          >
            <PhoneCall className="w-4 h-4 animate-bounce" />
            <span>24/7 Dorm Medical SOS</span>
          </button>
        </div>

        {/* HOSTEL MEDICAL CONTEXT CARDS */}
        <div className="mt-5 pt-4 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] text-slate-400 block font-medium">Campus Health Center</span>
              <p className="text-xs font-bold text-white truncate">Kepler Clinic, Bay 1</p>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-purple-950/40 border border-purple-800/50 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] text-purple-300/80 block font-medium">Hostel Medical Quota</span>
              <p className="text-xs font-bold text-white font-mono-code">
                ₹{(balances?.medicineAllowanceLeft ?? 1850).toLocaleString('en-IN', { minimumFractionDigits: 2 })} left
              </p>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-emerald-950/40 border border-emerald-800/50 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] text-emerald-300/80 block font-medium">Student Health ID</span>
              <p className="text-xs font-bold text-white truncate">Blood Group: O+ Positive</p>
            </div>
          </div>
        </div>
      </div>

      {/* CATEGORY FILTER TABS */}
      <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-900 border border-slate-800 overflow-x-auto">
        {['all', 'Fever & Pain', 'First Aid', 'Flu & Allergy', 'Digestive', 'Hydration'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              selectedCategory === cat
                ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30 font-bold'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            {cat === 'all' ? 'All Medicines' : cat}
          </button>
        ))}
      </div>

      {/* MEDICINE CATALOG GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMedicines.map((med) => (
          <div
            key={med.id}
            className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition-all space-y-4 shadow-lg"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/30">
                  {med.category}
                </span>
                <span className="text-[11px] font-semibold text-slate-400">{med.dosage}</span>
              </div>

              <h3 className="text-base font-bold text-white tracking-tight leading-snug">
                {med.name}
              </h3>

              <p className="text-xs text-slate-300 leading-relaxed">
                {med.description}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] text-slate-400 block">Clinic Subsidized Price</span>
                <span className="text-lg font-black font-mono-code text-white">
                  ₹{med.price.toFixed(2)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => handleOrderMedicine(med)}
                disabled={isOrdering === med.id}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 text-white font-bold text-xs shadow-md shadow-rose-600/30 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
              >
                {isOrdering === med.id ? (
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Plus className="w-3.5 h-3.5" />
                )}
                <span>Dispense</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* DISPENSARY NOTICE */}
      <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs text-slate-400 flex items-start gap-3">
        <Info className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-slate-300">Hostel Resident Health Directive</p>
          <p className="leading-relaxed">
            All OTC medicines are pre-approved by the Apex University Medical Officer. For acute symptoms, fever lasting {'>'}24 hours, or specialized prescription refills, visit the Resident Doctor on duty at Kepler Residence Hall Clinic (Rm 102).
          </p>
        </div>
      </div>
    </div>
  );
};
