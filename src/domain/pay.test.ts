import { describe, it, expect } from 'vitest';
import { calculateShiftPay } from './pay';

describe('calculateShiftPay', () => {
  it('считает обычную смену с перерывом и чаевыми', () => {
    const result = calculateShiftPay({
      start: '09:00',
      end: '17:30', // 8.5 ч
      breakMinutes: 30, // 8 ч оплачиваемых
      hourlyRate: 14,
      tips: 15,
    });

    expect(result.isOvernight).toBe(false);
    expect(result.paidHours).toBe(8);
    expect(result.regularHours).toBe(8);
    expect(result.overtimeHours).toBe(0);
    expect(result.basePay).toBe(112);
    expect(result.overtimePay).toBe(0);
    expect(result.totalPay).toBe(127);
  });

  it('корректно считает смену через полночь', () => {
    const result = calculateShiftPay({
      start: '20:00',
      end: '04:00', // 8 ч через полночь
      breakMinutes: 0,
      hourlyRate: 15,
      tips: 0,
    });

    expect(result.isOvernight).toBe(true);
    expect(result.paidHours).toBe(8);
    expect(result.totalPay).toBe(120);
  });

  it('считает овертайм по ставке 1.5x сверх 8 часов', () => {
    const result = calculateShiftPay({
      start: '08:00',
      end: '19:00', // 11 ч
      breakMinutes: 60, // 10 ч оплачиваемых -> 8 ч база + 2 ч овертайм
      hourlyRate: 12,
      tips: 10,
    });

    expect(result.paidHours).toBe(10);
    expect(result.regularHours).toBe(8);
    expect(result.overtimeHours).toBe(2);
    expect(result.basePay).toBe(96);
    expect(result.overtimePay).toBe(36); // 2 * 12 * 1.5
    expect(result.totalPay).toBe(142);   // 96 + 36 + 10
  });
});