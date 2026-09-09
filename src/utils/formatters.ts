/**
 * Currency and date formatting utilities for UniVault India (INR ₹)
 */

export const formatINR = (val?: number | null): string => {
  if (val === undefined || val === null || isNaN(val)) return '₹0.00';
  return `₹${Number(val).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export const formatINRCompact = (val?: number | null): string => {
  if (val === undefined || val === null || isNaN(val)) return '₹0';
  return `₹${Number(val).toLocaleString('en-IN')}`;
};

export interface FeeDueInfo {
  isWithin7Days: boolean;
  daysLeft: number;
  isOverdue: boolean;
  isDueToday: boolean;
  formattedDueDate: string;
}

export const getFeeDueInfo = (dueDateStr: string): FeeDueInfo => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(dueDateStr);
    dueDate.setHours(0, 0, 0, 0);
    const diffTime = dueDate.getTime() - today.getTime();
    const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const isOverdue = daysLeft < 0;
    const isDueToday = daysLeft === 0;
    const isWithin7Days = daysLeft <= 7;

    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };
    const formattedDueDate = dueDate.toLocaleDateString('en-US', options);

    return {
      isWithin7Days,
      daysLeft,
      isOverdue,
      isDueToday,
      formattedDueDate,
    };
  } catch {
    return {
      isWithin7Days: false,
      daysLeft: 999,
      isOverdue: false,
      isDueToday: false,
      formattedDueDate: dueDateStr,
    };
  }
};
