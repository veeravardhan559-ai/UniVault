export type WalletType = 'cash' | 'credits';

export type UserRole = 'student' | 'parent';

export type StudentCategory = 'hosteler' | 'day_scholar';

export type NavigationTab =
  | 'dashboard'
  | 'transactions'
  | 'fees'
  | 'fees_tuition'
  | 'fees_hostel'
  | 'fees_transport'
  | 'medicine'
  | 'canteens'
  | 'print_centers'
  | 'library'
  | 'cafes'
  | 'merchants'
  | 'login'
  | 'parent_home'
  | 'parent_transactions'
  | 'parent_analytics'
  | 'parent_allowance'
  | 'parent_limits';

export type TransactionCategory =
  | 'Food'
  | 'Printing'
  | 'Laundry'
  | 'Medicine'
  | 'Transfers'
  | 'TopUp'
  | 'Bookstore'
  | 'Tuition'
  | 'Hostel'
  | 'Transportation';

export interface Transaction {
  id: string;
  merchantName: string;
  category: TransactionCategory;
  timestamp: string;
  amount: number;
  type: 'debit' | 'credit';
  walletSource: WalletType;
  location: string;
  receiptId: string;
  note?: string;
  avatarUrl?: string;
}

export interface StudentProfile {
  id: string; // e.g., "STU-2026-904"
  name: string;
  email: string;
  department: string;
  college: string;
  academicYear: string;
  validThru: string;
  barcode: string;
  avatarUrl: string;
  nfcCardNumber: string;
  libraryCardNo: string;
  studentCategory: StudentCategory; // 'hosteler' | 'day_scholar'
  // Hosteler specific
  dormRoom: string;
  hostelBlock: string;
  roomNumber: string;
  messPlan: string;
  campusAddress: string;
  // Day Scholar specific
  busRouteNumber: string;
  busStop: string;
  busPassId: string;
  transportShift: string;
  // Common
  permanentAddress: string;
}

export type FeeType = 'tuition' | 'hostel' | 'transportation';
export type FeeStatus = 'paid' | 'pending' | 'overdue';

export interface FeeItem {
  id: string;
  title: string;
  feeType: FeeType;
  amount: number;
  dueDate: string;
  term: string;
  status: FeeStatus;
  academicYear: string;
  description: string;
  applicableTo: 'all' | 'hosteler' | 'day_scholar';
  breakdown: { label: string; amount: number }[];
  paidAt?: string;
  receiptNumber?: string;
  transactionId?: string;
}

export interface Merchant {
  id: string;
  name: string;
  category: 'Canteens' | 'Library' | 'Cafes' | 'Print Centers' | 'Convenience Stores' | 'Bookstores' | 'Tech Labs' | 'Dorm Utilities';
  location: string;
  building: string;
  openNow: boolean;
  hours: string;
  acceptsMealPlan: boolean;
  studentDiscountPercent?: number;
  discountNote?: string;
  rating: number;
  popularItems: string[];
  imageUrl: string;
  recommendedPrice?: number;
}

export interface PeerStudent {
  id: string;
  name: string;
  studentId: string;
  email: string;
  avatar: string;
  department: string;
  isRecent?: boolean;
}

export interface WalletBalances {
  cash: number;           // Unified UniVault Cash balance in ₹ INR
  credits?: number;       // Optional legacy compatibility
  foodBudgetSpent: number;
  foodBudgetTotal: number;
  printingPagesUsed: number;
  printingPagesTotal: number;
  laundryCreditsLeft: number;
  medicineAllowanceLeft: number;
  medicineAllowanceTotal: number;
}

export interface ToastMessage {
  id: string;
  title: string;
  description: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

export interface ParentProfile {
  name: string;
  mobileNumber: string;
  relationship: 'Father' | 'Mother' | 'Guardian';
  email: string;
  linkedChildId: string;
  linkedChildName: string;
  dailySpendingLimit: number; // in ₹ INR, e.g. 1200
  lowBalanceAlertThreshold: number; // in ₹ INR, e.g. 1000
  smsAlertsEnabled: boolean;
  instantFreeze: boolean;
}
