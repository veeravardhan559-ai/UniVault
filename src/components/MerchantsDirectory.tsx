import React, { useState, useEffect } from 'react';
import { useWallet } from '../context/WalletContext';
import { CAMPUS_MERCHANTS } from '../data/mockData';
import {
  Search,
  Clock,
  MapPin,
  Percent,
  Star,
  QrCode,
  Utensils,
  BookOpen,
  Coffee,
  Printer,
  Sparkles,
  CheckCircle2,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { Merchant } from '../types';

interface DirectoryViewProps {
  forcedCategory?: 'Canteens' | 'Print Centers' | 'Library' | 'Cafes';
}

export const MerchantsDirectory: React.FC<DirectoryViewProps> = ({ forcedCategory }) => {
  const {
    activeTab,
    setActiveTab,
    setPreselectedMerchantName,
    setIsScannerOpen,
    setIsSplitBillModalOpen,
    triggerHapticFeedback,
  } = useWallet();

  // Determine effective category based on prop or activeTab
  const currentTabCategory = forcedCategory || (
    activeTab === 'canteens'
      ? 'Canteens'
      : activeTab === 'print_centers'
      ? 'Print Centers'
      : activeTab === 'library'
      ? 'Library'
      : activeTab === 'cafes'
      ? 'Cafes'
      : 'All'
  );

  const [activeCategory, setActiveCategory] = useState<string>(currentTabCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyMealPlan, setOnlyMealPlan] = useState(false);
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [onlyDiscount, setOnlyDiscount] = useState(false);

  useEffect(() => {
    setActiveCategory(currentTabCategory);
  }, [currentTabCategory]);

  const filteredMerchants = CAMPUS_MERCHANTS.filter((m) => {
    const matchesCategory =
      activeCategory === 'All'
        ? true
        : m.category.toLowerCase() === activeCategory.toLowerCase();

    const matchesSearch =
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.building.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.popularItems.some((item) => item.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesMeal = !onlyMealPlan || m.acceptsMealPlan;
    const matchesOpen = !onlyOpen || m.openNow;
    const matchesDiscount = !onlyDiscount || (m.studentDiscountPercent && m.studentDiscountPercent > 0);

    return matchesCategory && matchesSearch && matchesMeal && matchesOpen && matchesDiscount;
  });

  const handlePayAtMerchant = (merchant: Merchant) => {
    triggerHapticFeedback();
    setPreselectedMerchantName(merchant.name);
    setIsScannerOpen(true);
  };

  // Header meta information based on active tab
  const getHeaderInfo = () => {
    if (activeCategory === 'Canteens' || activeTab === 'canteens') {
      return {
        badge: 'Campus Dining & Food Services',
        badgeIcon: <Utensils className="w-3.5 h-3.5 text-amber-400" />,
        title: 'Campus Canteens & Dining Halls',
        desc: 'Enjoy multi-cuisine dining, student mess boarding, and grab-and-go snack hubs with UniVault Cash and Meal Credits.',
        accentGlow: 'bg-amber-500/10',
        activeFilterColor: 'bg-amber-600 shadow-amber-600/30',
      };
    }
    if (activeCategory === 'Print Centers' || activeTab === 'print_centers') {
      return {
        badge: 'Print Centers, Xerox & 3D Fabrication',
        badgeIcon: <Printer className="w-3.5 h-3.5 text-cyan-400" />,
        title: 'Campus Print Centers & CAD Labs',
        desc: 'Access high-speed color duplex printing, plotters, thesis binding, photocopy xerox stations, and 3D prototyping labs.',
        accentGlow: 'bg-cyan-500/10',
        activeFilterColor: 'bg-cyan-600 shadow-cyan-600/30',
      };
    }
    if (activeCategory === 'Library' || activeTab === 'library') {
      return {
        badge: 'Academic Resources & Bookstores',
        badgeIcon: <BookOpen className="w-3.5 h-3.5 text-indigo-400" />,
        title: 'Campus Library & Academic Hubs',
        desc: 'Access 24/7 silent study pods, digital research archives, textbook supplies, and courseware kits with your Student ID.',
        accentGlow: 'bg-indigo-500/10',
        activeFilterColor: 'bg-indigo-600 shadow-indigo-600/30',
      };
    }
    if (activeCategory === 'Cafes' || activeTab === 'cafes') {
      return {
        badge: 'Coffee Shops & Quick Bites',
        badgeIcon: <Coffee className="w-3.5 h-3.5 text-rose-400" />,
        title: 'Campus Cafes, Coffee Bars & Lounges',
        desc: 'Grab artisan single-origin brews, fresh smoothies, pastries, and study fuel with verified student discounts.',
        accentGlow: 'bg-rose-500/10',
        activeFilterColor: 'bg-rose-600 shadow-rose-600/30',
      };
    }
    return {
      badge: 'Campus Ecosystem Directory',
      badgeIcon: <Sparkles className="w-3.5 h-3.5 text-indigo-400" />,
      title: 'Campus Merchant Directory',
      desc: 'Browse partner spots across campus including canteens, print centers, libraries, bookstores, and cafes.',
      accentGlow: 'bg-indigo-500/10',
      activeFilterColor: 'bg-indigo-600 shadow-indigo-600/30',
    };
  };

  const headerInfo = getHeaderInfo();

  return (
    <div className="w-full space-y-6 pb-12" id="directory-view-container">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 rounded-3xl p-6 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className={`absolute top-0 right-0 w-80 h-80 ${headerInfo.accentGlow} rounded-full blur-3xl pointer-events-none`} />

        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700/60 text-xs font-bold text-slate-200 mb-2">
            {headerInfo.badgeIcon}
            <span>{headerInfo.badge}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-1">
            {headerInfo.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
            {headerInfo.desc}
          </p>
        </div>

        {/* Search & Quick Filter Controls */}
        <div className="mt-5 flex flex-col md:flex-row items-stretch md:items-center gap-3 relative z-10">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              id="directory-search-input"
              placeholder={`Search ${
                activeCategory === 'Canteens'
                  ? 'dining halls, dishes, thali, mess...'
                  : activeCategory === 'Print Centers'
                  ? 'print labs, xerox, spiral binding, 3D printing...'
                  : activeCategory === 'Library'
                  ? 'libraries, books, stationery, study pods...'
                  : activeCategory === 'Cafes'
                  ? 'cafes, espresso, smoothies, snacks...'
                  : 'locations, menus, perks...'
              }`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl bg-slate-950/80 border border-slate-700 text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              id="filter-open-now"
              onClick={() => setOnlyOpen(!onlyOpen)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                onlyOpen
                  ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-950/40'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Open Now</span>
            </button>

            {(activeCategory === 'Canteens' || activeCategory === 'Print Centers' || activeCategory === 'Cafes' || activeCategory === 'All') && (
              <button
                type="button"
                id="filter-meal-plan"
                onClick={() => setOnlyMealPlan(!onlyMealPlan)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  onlyMealPlan
                    ? 'bg-indigo-950/80 border-indigo-500 text-indigo-300 shadow-md shadow-indigo-950/40'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Utensils className="w-3.5 h-3.5" />
                <span>Meal Plan / Quota OK</span>
              </button>
            )}

            <button
              type="button"
              id="filter-discounts"
              onClick={() => setOnlyDiscount(!onlyDiscount)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                onlyDiscount
                  ? 'bg-amber-950/80 border-amber-500 text-amber-300 shadow-md shadow-amber-950/40'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <Percent className="w-3.5 h-3.5" />
              <span>Discounts</span>
            </button>
          </div>
        </div>
      </div>

      {/* Directory Category Navigation Pills (Allows switching seamlessly between Canteens, Print Centers, Library, and Cafes) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { label: 'All Places', value: 'All', icon: <SlidersHorizontal className="w-3.5 h-3.5" /> },
          { label: 'Canteens & Mess', value: 'Canteens', icon: <Utensils className="w-3.5 h-3.5 text-amber-400" /> },
          { label: 'Print Centers', value: 'Print Centers', icon: <Printer className="w-3.5 h-3.5 text-cyan-400" /> },
          { label: 'Library & Books', value: 'Library', icon: <BookOpen className="w-3.5 h-3.5 text-indigo-400" /> },
          { label: 'Cafes & Bakery', value: 'Cafes', icon: <Coffee className="w-3.5 h-3.5 text-rose-400" /> },
        ].map((tab) => {
          const isSelected = activeCategory.toLowerCase() === tab.value.toLowerCase();
          return (
            <button
              key={tab.value}
              id={`tab-filter-${tab.value.toLowerCase().replace(/\s+/g, '-')}`}
              onClick={() => {
                triggerHapticFeedback();
                setActiveCategory(tab.value);
                if (tab.value === 'Canteens') setActiveTab('canteens');
                else if (tab.value === 'Print Centers') setActiveTab('print_centers');
                else if (tab.value === 'Library') setActiveTab('library');
                else if (tab.value === 'Cafes') setActiveTab('cafes');
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                isSelected
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 ring-1 ring-indigo-400/40'
                  : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Merchants Grid */}
      {filteredMerchants.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-slate-900/60 border border-slate-800">
          <p className="text-slate-400 text-sm">No locations found matching your search and filter criteria.</p>
          <button
            onClick={() => {
              setSearchQuery('');
              setOnlyOpen(false);
              setOnlyMealPlan(false);
              setOnlyDiscount(false);
              setActiveCategory('All');
            }}
            className="mt-3 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredMerchants.map((merchant) => (
            <div
              key={merchant.id}
              id={`merchant-card-${merchant.id}`}
              className="group rounded-3xl bg-slate-900/90 border border-slate-800 overflow-hidden hover:border-slate-700 transition-all flex flex-col justify-between shadow-xl"
            >
              {/* Image banner with overlay badges */}
              <div className="relative h-44 w-full overflow-hidden bg-slate-950">
                <img
                  src={merchant.imageUrl}
                  alt={merchant.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

                {/* Status Badges */}
                <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                  {merchant.openNow ? (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/90 text-slate-950 flex items-center gap-1 shadow">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-950 animate-pulse"></span>
                      Open Now
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-800/90 text-slate-400">
                      Closed
                    </span>
                  )}

                  {merchant.acceptsMealPlan && (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-indigo-900/90 text-indigo-200 border border-indigo-700/60 shadow">
                      Meal Plan Accepted
                    </span>
                  )}
                </div>

                {/* Student Discount Tag */}
                {merchant.studentDiscountPercent && merchant.studentDiscountPercent > 0 && (
                  <div className="absolute top-3 right-3 bg-amber-500 text-slate-950 px-2.5 py-1 rounded-full text-[11px] font-extrabold flex items-center gap-1 shadow-lg">
                    <Percent className="w-3 h-3 stroke-[2.5]" />
                    <span>{merchant.studentDiscountPercent}% OFF</span>
                  </div>
                )}

                {/* Rating */}
                <div className="absolute bottom-3 left-3 flex items-center gap-1 bg-slate-900/90 px-2.5 py-1 rounded-xl border border-slate-700 text-xs font-bold text-amber-300">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>{merchant.rating}</span>
                </div>

                {/* Category Pill on Image */}
                <div className="absolute bottom-3 right-3">
                  <span className="px-2.5 py-1 rounded-xl text-[10px] font-bold uppercase tracking-wider bg-slate-950/80 border border-slate-700 text-slate-300 backdrop-blur-sm">
                    {merchant.category}
                  </span>
                </div>
              </div>

              {/* Merchant Info Body */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="text-base font-bold text-white group-hover:text-indigo-300 transition-colors">
                    {merchant.name}
                  </h3>

                  <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span className="truncate">{merchant.location} • {merchant.building}</span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
                    <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span>{merchant.hours}</span>
                  </div>

                  {merchant.discountNote && (
                    <div className="mt-2.5 px-2.5 py-1.5 rounded-xl bg-indigo-950/40 border border-indigo-800/40 text-[11px] text-indigo-300 font-medium flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span className="truncate">{merchant.discountNote}</span>
                    </div>
                  )}

                  {/* Popular items / perks */}
                  <div className="mt-3 pt-3 border-t border-slate-800/80">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      {merchant.category === 'Library' ? 'Available Services & Facilities:' : 'Popular Items & Highlights:'}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {merchant.popularItems.map((item, idx) => (
                        <span
                          key={idx}
                          className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-950 text-slate-300 border border-slate-800/80"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer Action Bar */}
                <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span>
                    <span className="text-[11px] font-medium text-slate-300 truncate">UniVault ID Enabled</span>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    {/* Direct Split Bill option on Canteens and Cafes merchant cards */}
                    {(merchant.category === 'Canteens' || merchant.category === 'Cafes') && (
                      <button
                        id={`btn-split-merchant-${merchant.id}`}
                        type="button"
                        onClick={() => {
                          triggerHapticFeedback();
                          setIsSplitBillModalOpen(true);
                        }}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-purple-950/60 hover:bg-purple-900/80 text-purple-300 hover:text-white border border-purple-800/80 font-bold text-xs transition-all active:scale-95 cursor-pointer shrink-0"
                        title="Split bill at this spot with classmates"
                      >
                        <Users className="w-3.5 h-3.5 text-purple-400" />
                        <span className="whitespace-nowrap">Split Bill</span>
                      </button>
                    )}

                    <button
                      id={`btn-pay-merchant-${merchant.id}`}
                      onClick={() => handlePayAtMerchant(merchant)}
                      className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/30 transition-all active:scale-95 cursor-pointer shrink-0"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span className="whitespace-nowrap">{merchant.category === 'Library' ? 'Pay / Reserve' : 'Pay Here'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
