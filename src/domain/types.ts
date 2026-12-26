export interface Shift {
    id: string;
    date: string;         // "YYYY-MM-DD"
    start: string;        // "HH:mm"
    end: string;          // "HH:mm" (если меньше start — смена через полночь)
    breakMinutes: number; // минуты перерыва (>= 0)
    place: string;        // например, "Royal Garden Hotel"
    hourlyRate: number;   // ставка в £ (> 0)
    tips: number;         // чаевые в £ (>= 0)
    notes?: string;       // необязательно
  }
  
  export interface ShiftPayBreakdown {
    grossMinutes: number;  // общая длина смены с перерывом
    paidMinutes: number;   // оплачиваемые минуты (минус перерыв)
    paidHours: number;     // оплачиваемые часы
    regularHours: number;  // часы по базовой ставке (до 8 ч)
    overtimeHours: number; // часы сверх 8 ч (1.5x)
    isOvernight: boolean;  // смена через полночь
    basePay: number;       // оплата за базовые часы
    overtimePay: number;   // оплата за овертайм
    totalPay: number;      // basePay + overtimePay + tips
  }