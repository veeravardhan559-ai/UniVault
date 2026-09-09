import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import {
  INITIAL_BALANCES,
  INITIAL_FEES,
  INITIAL_PARENT,
  INITIAL_STUDENT,
  INITIAL_TRANSACTIONS,
} from '../data/mockData';
import { getFeeDueInfo } from '../utils/formatters';
import {
  FeeItem,
  NavigationTab,
  ParentProfile,
  PeerStudent,
  StudentCategory,
  StudentProfile,
  ToastMessage,
  Transaction,
  TransactionCategory,
  UserRole,
  WalletBalances,
  WalletType,
} from '../types';

interface PayMerchantParams {
  merchantName: string;
  amount: number;
  walletSource?: WalletType;
  category: TransactionCategory;
  location: string;
  note?: string;
}

interface WalletContextType {
  user: StudentProfile;
  setUser: React.Dispatch<React.SetStateAction<StudentProfile>>;
  studentCategory: StudentCategory;
  setStudentCategory: (category: StudentCategory) => void;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  parent: ParentProfile;
  setParent: React.Dispatch<React.SetStateAction<ParentProfile>>;
  isAuthenticated: boolean;
  balances: WalletBalances;
  transactions: Transaction[];
  fees: FeeItem[];
  urgentFees: FeeItem[];
  urgentFeesCount: number;
  hasFeesDueWithin7Days: boolean;
  toasts: ToastMessage[];
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  isSidebarExpanded: boolean;
  setIsSidebarExpanded: (expanded: boolean | ((prev: boolean) => boolean)) => void;
  selectedReceiptTx: Transaction | null;
  setSelectedReceiptTx: (tx: Transaction | null) => void;
  selectedFeeToPay: FeeItem | null;
  setSelectedFeeToPay: (fee: FeeItem | null) => void;
  isPayFeeModalOpen: boolean;
  setIsPayFeeModalOpen: (open: boolean) => void;
  isScannerOpen: boolean;
  setIsScannerOpen: (open: boolean) => void;
  isShowQrOpen: boolean;
  setIsShowQrOpen: (open: boolean) => void;
  isTransferModalOpen: boolean;
  setIsTransferModalOpen: (open: boolean) => void;
  isSplitBillModalOpen: boolean;
  setIsSplitBillModalOpen: (open: boolean) => void;
  isTopUpModalOpen: boolean;
  setIsTopUpModalOpen: (open: boolean) => void;
  isRechargeQrModalOpen: boolean;
  setIsRechargeQrModalOpen: (open: boolean) => void;
  preselectedMerchantName: string | null;
  setPreselectedMerchantName: (name: string | null) => void;
  login: (studentId: string, password?: string, otp?: string) => Promise<boolean>;
  loginAsParent: (mobileNumber: string, otp: string) => Promise<boolean>;
  loginWithSSO: () => Promise<boolean>;
  logout: () => void;
  payMerchant: (params: PayMerchantParams) => Transaction | null;
  payFee: (feeId: string, method?: 'univault_cash' | 'upi_direct') => Promise<boolean>;
  topUpWallet: (amount: number, target?: WalletType, method?: string) => boolean;
  sendParentAllowance: (amount: number, note?: string) => boolean;
  updateParentLimits: (limits: Partial<ParentProfile>) => void;
  toggleCardFreeze: () => void;
  transferMoney: (recipient: PeerStudent, amount: number, note: string) => boolean;
  splitBillWithGroup: (title: string, totalAmount: number, participants: PeerStudent[], payMyShareNow: boolean) => boolean;
  addToast: (title: string, description: string, type?: ToastMessage['type']) => void;
  removeToast: (id: string) => void;
  resetAllData: () => void;
  triggerHapticFeedback: () => void;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

const STORAGE_KEYS = {
  BALANCES: 'univault_balances_v3',
  TRANSACTIONS: 'univault_transactions_v3',
  FEES: 'univault_fees_v3',
  AUTH: 'univault_auth_state_v1',
  USER: 'univault_user_profile_v3',
  PARENT: 'univault_parent_profile_v1',
  ROLE: 'univault_user_role_v1',
  CATEGORY: 'univault_student_category_v1',
};

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<StudentProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.USER);
      return saved ? { ...INITIAL_STUDENT, ...JSON.parse(saved) } : INITIAL_STUDENT;
    } catch {
      return INITIAL_STUDENT;
    }
  });

  const [studentCategory, setStudentCategoryState] = useState<StudentCategory>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CATEGORY) as StudentCategory;
      return saved === 'hosteler' || saved === 'day_scholar' ? saved : (user.studentCategory || 'hosteler');
    } catch {
      return user.studentCategory || 'hosteler';
    }
  });

  const [parent, setParent] = useState<ParentProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PARENT);
      return saved ? { ...INITIAL_PARENT, ...JSON.parse(saved) } : INITIAL_PARENT;
    } catch {
      return INITIAL_PARENT;
    }
  });

  const [userRole, setUserRole] = useState<UserRole>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ROLE);
      return (saved === 'parent' || saved === 'student') ? saved : 'student';
    } catch {
      return 'student';
    }
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.AUTH);
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  const [balances, setBalances] = useState<WalletBalances>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.BALANCES);
      return saved ? { ...INITIAL_BALANCES, ...JSON.parse(saved) } : INITIAL_BALANCES;
    } catch {
      return INITIAL_BALANCES;
    }
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
    } catch {
      return INITIAL_TRANSACTIONS;
    }
  });

  const [fees, setFees] = useState<FeeItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.FEES);
      return saved ? JSON.parse(saved) : INITIAL_FEES;
    } catch {
      return INITIAL_FEES;
    }
  });

  const [activeTab, setActiveTab] = useState<NavigationTab>(() => {
    try {
      const savedRole = localStorage.getItem(STORAGE_KEYS.ROLE);
      return savedRole === 'parent' ? 'parent_home' : 'dashboard';
    } catch {
      return 'dashboard';
    }
  });

  const [selectedReceiptTx, setSelectedReceiptTx] = useState<Transaction | null>(null);
  const [selectedFeeToPay, setSelectedFeeToPay] = useState<FeeItem | null>(null);
  const [isPayFeeModalOpen, setIsPayFeeModalOpen] = useState(false);

  // Modals state
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isShowQrOpen, setIsShowQrOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isSplitBillModalOpen, setIsSplitBillModalOpen] = useState(false);
  const [isTopUpModalOpen, setIsTopUpModalOpen] = useState(false);
  const [isRechargeQrModalOpen, setIsRechargeQrModalOpen] = useState(false);
  const [preselectedMerchantName, setPreselectedMerchantName] = useState<string | null>(null);
  const [isSidebarExpanded, setIsSidebarExpanded] = useState<boolean>(true);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Calculate urgent fees (due within 7 days) for the active student category
  const urgentFees = useMemo(() => {
    return fees.filter((f) => {
      if (f.status === 'paid') return false;
      if (f.applicableTo === 'hosteler' && studentCategory !== 'hosteler') return false;
      if (f.applicableTo === 'day_scholar' && studentCategory !== 'day_scholar') return false;
      if (!['tuition', 'hostel', 'transportation'].includes(f.feeType)) return false;
      const dueInfo = getFeeDueInfo(f.dueDate);
      return dueInfo.isWithin7Days;
    });
  }, [fees, studentCategory]);

  const urgentFeesCount = urgentFees.length;
  const hasFeesDueWithin7Days = urgentFeesCount > 0;

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.BALANCES, JSON.stringify(balances));
    } catch (e) {
      console.warn('Storage sync error', e);
    }
  }, [balances]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
    } catch (e) {
      console.warn('Storage sync error', e);
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.FEES, JSON.stringify(fees));
    } catch (e) {
      console.warn('Storage sync error', e);
    }
  }, [fees]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(isAuthenticated));
    } catch (e) {
      console.warn('Storage sync error', e);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PARENT, JSON.stringify(parent));
    } catch (e) {
      console.warn('Storage sync error', e);
    }
  }, [parent]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    } catch (e) {
      console.warn('Storage sync error', e);
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ROLE, userRole);
    } catch (e) {
      console.warn('Storage sync error', e);
    }
  }, [userRole]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CATEGORY, studentCategory);
    } catch (e) {
      console.warn('Storage sync error', e);
    }
  }, [studentCategory]);

  const setStudentCategory = (category: StudentCategory) => {
    triggerHapticFeedback();
    setStudentCategoryState(category);
    setUser((prev) => ({ ...prev, studentCategory: category }));
    addToast(
      'Category Updated',
      category === 'hosteler'
        ? 'Switched to Hosteler: Hostel fee and Kepler Hall room enabled.'
        : 'Switched to Day Scholar: Transportation fee and Route #14 pass enabled.',
      'info'
    );
  };

  const addToast = (title: string, description: string, type: ToastMessage['type'] = 'success') => {
    const id = 'toast-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
    setToasts((prev) => [...prev, { id, title, description, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const triggerHapticFeedback = () => {
    if (typeof window !== 'undefined' && 'navigator' in window && navigator.vibrate) {
      try {
        navigator.vibrate([15, 30, 15]);
      } catch {
        // Safe ignore
      }
    }
  };

  const login = async (studentId: string, _password?: string, _otp?: string): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    if (studentId.trim() && studentId !== user.id) {
      setUser((prev) => ({ ...prev, id: studentId.trim() }));
    }
    setUserRole('student');
    setIsAuthenticated(true);
    setActiveTab('dashboard');
    addToast('Login Verified', `Welcome back, ${user.name}! (${studentId.trim() || user.id})`, 'success');
    return true;
  };

  const loginAsParent = async (mobileNumber: string, _otp: string): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    if (mobileNumber.trim()) {
      setParent((prev) => ({ ...prev, mobileNumber: mobileNumber.trim() }));
    }
    setUserRole('parent');
    setIsAuthenticated(true);
    setActiveTab('parent_home');
    addToast(
      'Parent Verified',
      `Welcome, ${parent.name}! Viewing linked dashboard for ${user.name} (${user.id}).`,
      'success'
    );
    return true;
  };

  const loginWithSSO = async (): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 900));
    setUserRole('student');
    setIsAuthenticated(true);
    setActiveTab('dashboard');
    addToast('Campus SSO Verified', `Connected via University Identity Provider`, 'success');
    return true;
  };

  const logout = () => {
    setIsAuthenticated(false);
    setActiveTab('login');
    addToast('Session Ended', 'You have been securely signed out of UniVault.', 'info');
  };

  const updateParentLimits = (limits: Partial<ParentProfile>) => {
    setParent((prev) => ({ ...prev, ...limits }));
    addToast('Parent Controls Updated', 'Child spending limits and alert preferences saved.', 'info');
  };

  const toggleCardFreeze = () => {
    triggerHapticFeedback();
    const nextState = !parent.instantFreeze;
    setParent((prev) => ({ ...prev, instantFreeze: nextState }));
    if (nextState) {
      addToast(
        'Student Card Frozen',
        `Instant card freeze activated for ${user.name}. POS, Fees and P2P transactions are blocked.`,
        'warning'
      );
    } else {
      addToast(
        'Student Card Unfrozen',
        `Card freeze removed. ${user.name} can resume campus transactions normally.`,
        'success'
      );
    }
  };

  const sendParentAllowance = (amount: number, note?: string): boolean => {
    triggerHapticFeedback();
    const receiptNum = Math.floor(80000 + Math.random() * 19000);
    const newTx: Transaction = {
      id: 'tx-' + Date.now(),
      merchantName: `Parent Allowance (${parent.name})`,
      category: 'TopUp',
      timestamp: 'Just now',
      amount,
      type: 'credit',
      walletSource: 'cash',
      location: 'UniVault Parent Gateway',
      receiptId: `UV-${receiptNum}`,
      note: note || `Allowance from ${parent.name} (${parent.relationship}) via UPI Direct`,
    };

    setBalances((prev) => ({
      ...prev,
      cash: Number((prev.cash + amount).toFixed(2)),
    }));

    setTransactions((prev) => [newTx, ...prev]);
    addToast(
      'Allowance Deposited',
      `Sent ₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })} directly into ${user.name}'s UniVault Cash!`,
      'success'
    );
    return true;
  };

  const payFee = async (feeId: string, method: 'univault_cash' | 'upi_direct' = 'univault_cash'): Promise<boolean> => {
    triggerHapticFeedback();
    const targetFee = fees.find((f) => f.id === feeId);
    if (!targetFee) {
      addToast('Fee Not Found', 'The requested fee item could not be found.', 'error');
      return false;
    }

    if (parent.instantFreeze) {
      addToast(
        'Payment Blocked',
        'Your card/account is currently locked under Parent Controls. Please ask your parent to unfreeze.',
        'error'
      );
      return false;
    }

    if (method === 'univault_cash' && balances.cash < targetFee.amount) {
      addToast(
        'Insufficient UniVault Cash',
        `Available balance is ₹${balances.cash.toLocaleString('en-IN', { minimumFractionDigits: 2 })}, but fee requires ₹${targetFee.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}. Please recharge wallet or pay via UPI Direct.`,
        'error'
      );
      return false;
    }

    await new Promise((resolve) => setTimeout(resolve, 800));

    const receiptNum = Math.floor(80000 + Math.random() * 19000);
    const receiptCode = `REC-${targetFee.feeType.toUpperCase().slice(0, 3)}-${receiptNum}`;
    const txId = 'tx-fee-' + Date.now();

    let txCategory: TransactionCategory = 'Tuition';
    if (targetFee.feeType === 'hostel') txCategory = 'Hostel';
    if (targetFee.feeType === 'transportation') txCategory = 'Transportation';

    const newTx: Transaction = {
      id: txId,
      merchantName: `University Accounts Office (${targetFee.title})`,
      category: txCategory,
      timestamp: 'Just now',
      amount: targetFee.amount,
      type: 'debit',
      walletSource: 'cash',
      location: 'Apex University Bursar Portal',
      receiptId: receiptCode,
      note: `${targetFee.title} - ${targetFee.term} (${method === 'univault_cash' ? 'UniVault Cash' : 'UPI Direct'})`,
    };

    if (method === 'univault_cash') {
      setBalances((prev) => ({
        ...prev,
        cash: Math.max(0, Number((prev.cash - targetFee.amount).toFixed(2))),
      }));
    }

    setFees((prev) =>
      prev.map((f) =>
        f.id === feeId
          ? {
              ...f,
              status: 'paid',
              paidAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
              receiptNumber: receiptCode,
              transactionId: txId,
            }
          : f
      )
    );

    setTransactions((prev) => [newTx, ...prev]);
    setSelectedReceiptTx(newTx);

    addToast(
      'Fee Payment Successful!',
      `Paid ₹${targetFee.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })} for ${targetFee.title}. Receipt #${receiptCode} generated.`,
      'success'
    );
    return true;
  };

  const payMerchant = ({
    merchantName,
    amount,
    category,
    location,
    note,
  }: PayMerchantParams): Transaction | null => {
    triggerHapticFeedback();

    if (parent.instantFreeze) {
      addToast(
        'Transaction Blocked',
        `Card is currently locked by Parent Controls. Unfreeze card from Parent to proceed.`,
        'error'
      );
      return null;
    }

    const available = balances.cash;
    if (available < amount) {
      addToast(
        'Insufficient UniVault Cash',
        `You have ₹${available.toLocaleString('en-IN', { minimumFractionDigits: 2 })} in UniVault Cash, but need ₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}.`,
        'error'
      );
      return null;
    }

    const receiptNum = Math.floor(80000 + Math.random() * 19000);
    const newTx: Transaction = {
      id: 'tx-' + Date.now(),
      merchantName,
      category,
      timestamp: 'Just now',
      amount,
      type: 'debit',
      walletSource: 'cash',
      location,
      receiptId: `UV-${receiptNum}`,
      note: note || `Payment at ${merchantName}`,
    };

    setBalances((prev) => {
      const updated = { ...prev };
      updated.cash = Math.max(0, Number((prev.cash - amount).toFixed(2)));

      if (category === 'Food') {
        updated.foodBudgetSpent = Number((prev.foodBudgetSpent + amount).toFixed(2));
      } else if (category === 'Printing') {
        const pages = Math.round(amount / 2) || 10;
        updated.printingPagesUsed = Math.min(prev.printingPagesTotal, prev.printingPagesUsed + pages);
      } else if (category === 'Laundry') {
        updated.laundryCreditsLeft = Math.max(0, prev.laundryCreditsLeft - 1);
      } else if (category === 'Medicine') {
        updated.medicineAllowanceLeft = Math.max(0, Number((prev.medicineAllowanceLeft - amount).toFixed(2)));
      }

      return updated;
    });

    setTransactions((prev) => [newTx, ...prev]);
    addToast('Payment Successful', `Paid ₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })} to ${merchantName}`, 'success');
    return newTx;
  };

  const topUpWallet = (amount: number, _target: WalletType = 'cash', method: string = 'UPI'): boolean => {
    triggerHapticFeedback();
    const receiptNum = Math.floor(80000 + Math.random() * 19000);
    const newTx: Transaction = {
      id: 'tx-' + Date.now(),
      merchantName: `Wallet Recharge (${method})`,
      category: 'TopUp',
      timestamp: 'Just now',
      amount,
      type: 'credit',
      walletSource: 'cash',
      location: 'UniVault Secure Gateway',
      receiptId: `UV-${receiptNum}`,
      note: `Added ₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })} to UniVault Cash`,
    };

    setBalances((prev) => ({
      ...prev,
      cash: Number((prev.cash + amount).toFixed(2)),
    }));

    setTransactions((prev) => [newTx, ...prev]);
    addToast(
      'Wallet Recharged',
      `Successfully added ₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })} to your UniVault Cash balance`,
      'success'
    );
    return true;
  };

  const transferMoney = (recipient: PeerStudent, amount: number, note: string): boolean => {
    triggerHapticFeedback();

    if (parent.instantFreeze) {
      addToast(
        'Transfer Blocked',
        `Peer transfers are currently disabled under Parent Controls.`,
        'error'
      );
      return false;
    }

    if ((balances?.cash ?? 0) < amount) {
      addToast(
        'Transfer Failed',
        `Insufficient UniVault Cash (₹${(balances?.cash ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })} available). Recharge your wallet first.`,
        'error'
      );
      return false;
    }

    const receiptNum = Math.floor(80000 + Math.random() * 19000);
    const newTx: Transaction = {
      id: 'tx-' + Date.now(),
      merchantName: `Transfer to ${recipient.name}`,
      category: 'Transfers',
      timestamp: 'Just now',
      amount,
      type: 'debit',
      walletSource: 'cash',
      location: 'UniVault P2P Network',
      receiptId: `UV-${receiptNum}`,
      note: note || `Sent to ${recipient.studentId} (${recipient.email})`,
      avatarUrl: recipient.avatar,
    };

    setBalances((prev) => ({
      ...prev,
      cash: Number((prev.cash - amount).toFixed(2)),
    }));

    setTransactions((prev) => [newTx, ...prev]);
    addToast(
      'Transfer Sent',
      `Sent ₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })} to ${recipient.name}`,
      'success'
    );
    return true;
  };

  const splitBillWithGroup = (
    title: string,
    totalAmount: number,
    participants: PeerStudent[],
    payMyShareNow: boolean
  ): boolean => {
    triggerHapticFeedback();
    const count = participants.length + 1;
    const perPerson = Number((totalAmount / count).toFixed(2));

    if (payMyShareNow) {
      if ((balances?.cash ?? 0) < perPerson) {
        addToast(
          'Split Bill Notice',
          `Insufficient cash to pay your own share (₹${(perPerson ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}). Bill requests created for peers.`,
          'warning'
        );
      } else {
        const receiptNum = Math.floor(80000 + Math.random() * 19000);
        const newTx: Transaction = {
          id: 'tx-' + Date.now(),
          merchantName: `Split: ${title}`,
          category: 'Transfers',
          timestamp: 'Just now',
          amount: perPerson,
          type: 'debit',
          walletSource: 'cash',
          location: 'Group Split Engine',
          receiptId: `UV-${receiptNum}`,
          note: `My share of ${title} split with ${participants.map((p) => p.name).join(', ')}`,
        };

        setBalances((prev) => ({
          ...prev,
          cash: Number((prev.cash - perPerson).toFixed(2)),
        }));
        setTransactions((prev) => [newTx, ...prev]);
      }
    }

    addToast(
      'Split Requests Dispatched',
      `Sent payment requests of ₹${perPerson.toLocaleString('en-IN', { minimumFractionDigits: 2 })} each to ${participants.length} classmates.`,
      'success'
    );
    return true;
  };

  const resetAllData = () => {
    setBalances(INITIAL_BALANCES);
    setTransactions(INITIAL_TRANSACTIONS);
    setFees(INITIAL_FEES);
    setUser(INITIAL_STUDENT);
    setStudentCategoryState('hosteler');
    setParent(INITIAL_PARENT);
    setIsAuthenticated(true);
    addToast('Demo State Reset', 'Balances, fees and activity restored to default.', 'info');
  };

  return (
    <WalletContext.Provider
      value={{
        user,
        setUser,
        studentCategory,
        setStudentCategory,
        userRole,
        setUserRole,
        parent,
        setParent,
        isAuthenticated,
        balances,
        transactions,
        fees,
        urgentFees,
        urgentFeesCount,
        hasFeesDueWithin7Days,
        toasts,
        activeTab,
        setActiveTab,
        isSidebarExpanded,
        setIsSidebarExpanded,
        selectedReceiptTx,
        setSelectedReceiptTx,
        selectedFeeToPay,
        setSelectedFeeToPay,
        isPayFeeModalOpen,
        setIsPayFeeModalOpen,
        isScannerOpen,
        setIsScannerOpen,
        isShowQrOpen,
        setIsShowQrOpen,
        isTransferModalOpen,
        setIsTransferModalOpen,
        isSplitBillModalOpen,
        setIsSplitBillModalOpen,
        isTopUpModalOpen,
        setIsTopUpModalOpen,
        isRechargeQrModalOpen,
        setIsRechargeQrModalOpen,
        preselectedMerchantName,
        setPreselectedMerchantName,
        login,
        loginAsParent,
        loginWithSSO,
        logout,
        payMerchant,
        payFee,
        topUpWallet,
        sendParentAllowance,
        updateParentLimits,
        toggleCardFreeze,
        transferMoney,
        splitBillWithGroup,
        addToast,
        removeToast,
        resetAllData,
        triggerHapticFeedback,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = (): WalletContextType => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};
