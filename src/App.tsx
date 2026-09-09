import React, { useState } from 'react';
import { WalletProvider, useWallet } from './context/WalletContext';
import { Navbar } from './components/Navbar';
import { StudentIdCard } from './components/StudentIdCard';
import { DualWalletWidget } from './components/DualWalletWidget';
import { QuickActions } from './components/QuickActions';
import { SpendingBudgets } from './components/SpendingBudgets';
import { RecentActivity } from './components/RecentActivity';
import { ScannerPayModal } from './components/ScannerPayModal';
import { ShowQrModal } from './components/ShowQrModal';
import { RechargeQrModal } from './components/RechargeQrModal';
import { TransferModal } from './components/TransferModal';
import { SplitBillModal } from './components/SplitBillModal';
import { TopUpModal } from './components/TopUpModal';
import { DigitalReceiptModal } from './components/DigitalReceiptModal';
import { ToastContainer } from './components/ToastContainer';
import { MerchantsDirectory } from './components/MerchantsDirectory';
import { LoginScreen } from './components/LoginScreen';
import { MobileDock } from './components/MobileDock';
import { LeftSidebarNav } from './components/LeftSidebarNav';
import { TransactionsHistoryView } from './components/TransactionsHistoryView';
import { ParentDashboardView } from './components/ParentDashboardView';
import { FeesManagementView } from './components/FeesManagementView';
import { MedicineView } from './components/MedicineView';
import { PayFeeModal } from './components/PayFeeModal';
import { motion, AnimatePresence } from 'motion/react';
import {
  Wifi,
  Battery,
} from 'lucide-react';

const AppContent: React.FC = () => {
  const {
    isAuthenticated,
    activeTab,
    userRole,
    isSidebarExpanded,
  } = useWallet();

  const [isMobileDeviceView, setIsMobileDeviceView] = useState(false);

  // If not authenticated or on login tab, show Login Screen
  if (!isAuthenticated || activeTab === 'login') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between">
        <Navbar isMobileDeviceView={isMobileDeviceView} setIsMobileDeviceView={setIsMobileDeviceView} />
        <main className="flex-1 flex items-center justify-center p-4">
          <LoginScreen />
        </main>
        <footer className="border-t border-slate-900 py-4 text-center text-xs text-slate-500">
          UniVault FinTech ID System • Apex State University • Version 3.4.2
        </footer>
        <ToastContainer />
      </div>
    );
  }

  // Check if current tab is parent tab or role is parent
  const isParentMode = userRole === 'parent' || activeTab.startsWith('parent_');

  // Authenticated Main View
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar isMobileDeviceView={isMobileDeviceView} setIsMobileDeviceView={setIsMobileDeviceView} />

      {/* Main Content Area */}
      <main className="flex-1 pb-24 md:pb-12">
        {isMobileDeviceView ? (
          /* Mobile Phone Mockup Frame (Demonstrates Native Mobile FinTech App design) */
          <div className="max-w-md mx-auto my-6 px-3">
            <div className="relative rounded-[44px] bg-slate-900 border-[7px] border-slate-800 shadow-[0_0_50px_rgba(79,70,229,0.25)] overflow-hidden">
              {/* Phone Speaker & Dynamic Island */}
              <div className="h-8 bg-slate-950 flex items-center justify-between px-6 text-[10px] text-slate-400 font-medium">
                <span className="font-bold text-white">9:41</span>
                <div className="w-20 h-4 bg-black rounded-full mx-auto" />
                <div className="flex items-center gap-1.5">
                  <Wifi className="w-3 h-3" />
                  <Battery className="w-3.5 h-3.5" />
                </div>
              </div>

              {/* Scrollable Screen Content with smooth tab motion */}
              <div className="p-4 space-y-5 max-h-[800px] overflow-y-auto">
                <AnimatePresence mode="wait">
                  {isParentMode ? (
                    <motion.div
                      key={activeTab}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ParentDashboardView />
                    </motion.div>
                  ) : (
                    <motion.div
                      key={activeTab}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                    >
                      {activeTab === 'dashboard' && (
                        <div className="space-y-4">
                          <StudentIdCard />
                          <DualWalletWidget />
                          <QuickActions />
                          <SpendingBudgets />
                        </div>
                      )}

                      {(activeTab === 'fees' ||
                        activeTab === 'fees_tuition' ||
                        activeTab === 'fees_hostel' ||
                        activeTab === 'fees_transport') && (
                        <FeesManagementView />
                      )}

                      {activeTab === 'medicine' && (
                        <MedicineView />
                      )}

                      {(activeTab === 'transactions' || (activeTab as string) === 'transfer') && (
                        <TransactionsHistoryView />
                      )}

                      {(activeTab === 'canteens' ||
                        activeTab === 'print_centers' ||
                        activeTab === 'library' ||
                        activeTab === 'cafes' ||
                        activeTab === 'merchants') && (
                        <MerchantsDirectory />
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        ) : (
          /* Scaled Responsive Dashboard Layout with Left Compact Tab Navigation */
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Compact / Expandable Vertical Tab Bar on Left */}
              <div className={`transition-all duration-300 ${isSidebarExpanded ? 'lg:col-span-4 xl:col-span-3' : 'lg:col-span-1 xl:col-span-1 w-20'} lg:sticky lg:top-20`}>
                <LeftSidebarNav />
              </div>

              {/* Main Content Pane (Right Column) with Fluid Motion Transitions */}
              <div className={`transition-all duration-300 ${isSidebarExpanded ? 'lg:col-span-8 xl:col-span-9' : 'lg:col-span-11 xl:col-span-11'} space-y-6`}>
                <AnimatePresence mode="wait">
                  {isParentMode ? (
                    <motion.div
                      key={activeTab}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.22, ease: 'easeOut' }}
                    >
                      <ParentDashboardView />
                    </motion.div>
                  ) : (
                    <motion.div
                      key={activeTab}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.22, ease: 'easeOut' }}
                    >
                      {activeTab === 'dashboard' && (
                        <div className="space-y-6">
                          {/* Top Section: Larger Fully Displayed Student ID Card & Streamlined UniVault Cash Widget */}
                          <div className="space-y-5">
                            <StudentIdCard />
                            <DualWalletWidget />
                          </div>

                          {/* Instant Campus Actions */}
                          <QuickActions />

                          {/* Live Spending Budgets (Canteens, Library & Hostler-Only Laundry) */}
                          <div className="space-y-6">
                            <SpendingBudgets />
                          </div>
                        </div>
                      )}

                      {(activeTab === 'fees' ||
                        activeTab === 'fees_tuition' ||
                        activeTab === 'fees_hostel' ||
                        activeTab === 'fees_transport') && (
                        <FeesManagementView />
                      )}

                      {activeTab === 'medicine' && (
                        <MedicineView />
                      )}

                      {(activeTab === 'transactions' || (activeTab as string) === 'transfer') && (
                        <TransactionsHistoryView />
                      )}

                      {(activeTab === 'canteens' ||
                        activeTab === 'print_centers' ||
                        activeTab === 'library' ||
                        activeTab === 'cafes' ||
                        activeTab === 'merchants') && (
                        <MerchantsDirectory />
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Floating Bottom Dock */}
      <MobileDock />

      {/* Global Interactive Modals */}
      <ScannerPayModal />
      <ShowQrModal />
      <RechargeQrModal />
      <TransferModal />
      <SplitBillModal />
      <TopUpModal />
      <DigitalReceiptModal />
      <PayFeeModal />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <WalletProvider>
      <AppContent />
    </WalletProvider>
  );
}
