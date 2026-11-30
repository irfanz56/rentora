import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function calculateRentalPricing(
  dailyRate: number,
  weeklyRate: number | null | undefined,
  startDate: Date | string,
  endDate: Date | string,
  securityDeposit: number
) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const durationDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

  let rentalFee = 0;
  // If rental is 7+ days and weekly discount rate exists
  if (durationDays >= 7 && weeklyRate) {
    const weeks = Math.floor(durationDays / 7);
    const remainingDays = durationDays % 7;
    rentalFee = weeks * weeklyRate + remainingDays * dailyRate;
  } else {
    rentalFee = durationDays * dailyRate;
  }

  // 10% platform service fee for verified guarantee and 24/7 support
  const serviceFee = Math.round(rentalFee * 0.10);
  const depositAmount = securityDeposit;
  const totalFee = rentalFee + serviceFee + depositAmount;

  return {
    durationDays,
    dailyRate,
    rentalFee,
    serviceFee,
    depositAmount,
    totalFee,
  };
}
