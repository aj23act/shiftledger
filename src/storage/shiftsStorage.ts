import type { Shift } from '../domain/types';

const STORAGE_KEY = 'shiftledger:shifts:v1';
const GOAL_KEY = 'shiftledger:goal:v1';

export const DEFAULT_MONTHLY_GOAL = 2000;

export const SEED_SHIFTS: Shift[] = [
  {
    id: 'seed-1',
    date: '2026-12-03',
    start: '17:00',
    end: '01:30', // ночная смена через полночь
    breakMinutes: 30,
    place: 'Royal Garden Hotel',
    hourlyRate: 14.5,
    tips: 25,
    notes: 'Banquet event, late finish',
  },
  {
    id: 'seed-2',
    date: '2026-12-08',
    start: '09:00',
    end: '19:30', // 10ч оплачиваемых -> 2ч овертайм
    breakMinutes: 30,
    place: 'Jumeirah Carlton Tower',
    hourlyRate: 15,
    tips: 18,
    notes: 'Double service shift',
  },
  {
    id: 'seed-3',
    date: '2026-12-14',
    start: '12:00',
    end: '20:00',
    breakMinutes: 30,
    place: 'The Langham',
    hourlyRate: 14,
    tips: 12,
  },
  {
    id: 'seed-4',
    date: '2026-12-20',
    start: '18:00',
    end: '02:00',
    breakMinutes: 0,
    place: 'Royal Garden Hotel',
    hourlyRate: 14.5,
    tips: 30,
    notes: 'Holiday gala',
  },
];

export function loadShifts(): Shift[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      saveShifts(SEED_SHIFTS);
      return SEED_SHIFTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : SEED_SHIFTS;
  } catch {
    return SEED_SHIFTS;
  }
}

export function saveShifts(shifts: Shift[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(shifts));
  } catch {
    // ignore storage quota errors
  }
}

export function loadMonthlyGoal(): number {
  try {
    const raw = localStorage.getItem(GOAL_KEY);
    if (!raw) return DEFAULT_MONTHLY_GOAL;
    const value = Number(raw);
    return Number.isFinite(value) && value > 0 ? value : DEFAULT_MONTHLY_GOAL;
  } catch {
    return DEFAULT_MONTHLY_GOAL;
  }
}

export function saveMonthlyGoal(goal: number): void {
  try {
    localStorage.setItem(GOAL_KEY, String(goal));
  } catch {
    // ignore storage quota errors
  }
}