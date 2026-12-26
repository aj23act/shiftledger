import type { Shift, ShiftPayBreakdown } from './types';

export const REGULAR_HOURS_LIMIT = 8;
export const OVERTIME_MULTIPLIER = 1.5;

const MINUTES_IN_DAY = 24 * 60;

export function parseTimeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

export function calculateShiftPay(shift: Pick<Shift, 'start' | 'end' | 'breakMinutes' | 'hourlyRate' | 'tips'>): ShiftPayBreakdown {
  const startMinutes = parseTimeToMinutes(shift.start);
  let endMinutes = parseTimeToMinutes(shift.end);

  const isOvernight = endMinutes < startMinutes;
  if (isOvernight) {
    endMinutes += MINUTES_IN_DAY;
  }

  const grossMinutes = endMinutes - startMinutes;
  const paidMinutes = Math.max(0, grossMinutes - shift.breakMinutes);
  const paidHours = paidMinutes / 60;

  const regularHours = Math.min(paidHours, REGULAR_HOURS_LIMIT);
  const overtimeHours = Math.max(0, paidHours - REGULAR_HOURS_LIMIT);

  const basePay = roundCurrency(regularHours * shift.hourlyRate);
  const overtimePay = roundCurrency(overtimeHours * shift.hourlyRate * OVERTIME_MULTIPLIER);
  const totalPay = roundCurrency(basePay + overtimePay + shift.tips);

  return {
    grossMinutes,
    paidMinutes,
    paidHours,
    regularHours,
    overtimeHours,
    isOvernight,
    basePay,
    overtimePay,
    totalPay,
  };
}