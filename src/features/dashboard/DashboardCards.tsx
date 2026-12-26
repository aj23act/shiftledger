import { useState } from 'react';
import { PoundSterling, Clock, TrendingUp, Target, Pencil, Check, X } from 'lucide-react';
import type { Shift } from '../../domain/types';
import { calculateShiftPay, roundCurrency } from '../../domain/pay';

interface DashboardCardsProps {
  shifts: Shift[];
  monthlyGoal: number;
  onGoalChange: (newGoal: number) => void;
}

export function DashboardCards({ shifts, monthlyGoal, onGoalChange }: DashboardCardsProps) {
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(String(monthlyGoal));

  const totals = shifts.reduce(
    (acc, shift) => {
      const pay = calculateShiftPay(shift);
      return {
        earned: acc.earned + pay.totalPay,
        paidHours: acc.paidHours + pay.paidHours,
        regularHours: acc.regularHours + pay.regularHours,
        overtimeHours: acc.overtimeHours + pay.overtimeHours,
        tips: acc.tips + shift.tips,
      };
    },
    { earned: 0, paidHours: 0, regularHours: 0, overtimeHours: 0, tips: 0 }
  );

  const totalEarned = roundCurrency(totals.earned);
  const avgRate = totals.paidHours > 0 ? roundCurrency(totalEarned / totals.paidHours) : 0;
  const goalProgress = monthlyGoal > 0 ? Math.min(100, Math.round((totalEarned / monthlyGoal) * 100)) : 0;
  const remaining = Math.max(0, roundCurrency(monthlyGoal - totalEarned));

  const handleSaveGoal = () => {
    const parsed = Number(goalInput);
    if (Number.isFinite(parsed) && parsed > 0) {
      onGoalChange(parsed);
    } else {
      setGoalInput(String(monthlyGoal));
    }
    setIsEditingGoal(false);
  };

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Карточка 1: Заработано */}
      <div className="rounded-xl border border-white/10 bg-[#111113] p-5 transition hover:border-white/20">
        <div className="flex items-center justify-between text-zinc-400">
          <span className="text-xs font-medium uppercase tracking-wider">Net Earned</span>
          <PoundSterling className="h-4 w-4 text-emerald-400" />
        </div>
        <div className="mt-3 text-3xl font-semibold tracking-tight text-zinc-100 tabular-nums">
          £{totalEarned.toFixed(2)}
        </div>
        <div className="mt-2 flex items-center gap-2 text-xs text-zinc-400 tabular-nums">
          <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-emerald-400">
            {shifts.length} shifts
          </span>
          {totals.tips > 0 && <span>incl. £{totals.tips.toFixed(2)} tips</span>}
        </div>
      </div>

      {/* Карточка 2: Отработано часов */}
      <div className="rounded-xl border border-white/10 bg-[#111113] p-5 transition hover:border-white/20">
        <div className="flex items-center justify-between text-zinc-400">
          <span className="text-xs font-medium uppercase tracking-wider">Hours Worked</span>
          <Clock className="h-4 w-4 text-zinc-400" />
        </div>
        <div className="mt-3 text-3xl font-semibold tracking-tight text-zinc-100 tabular-nums">
          {totals.paidHours.toFixed(1)}h
        </div>
        <div className="mt-2 flex items-center gap-2 text-xs text-zinc-400 tabular-nums">
          <span>{totals.regularHours.toFixed(1)}h base</span>
          <span className="text-zinc-600">·</span>
          <span className={totals.overtimeHours > 0 ? 'text-emerald-400' : ''}>
            {totals.overtimeHours.toFixed(1)}h OT
          </span>
        </div>
      </div>

      {/* Карточка 3: Средняя ставка */}
      <div className="rounded-xl border border-white/10 bg-[#111113] p-5 transition hover:border-white/20">
        <div className="flex items-center justify-between text-zinc-400">
          <span className="text-xs font-medium uppercase tracking-wider">Avg Hourly Rate</span>
          <TrendingUp className="h-4 w-4 text-zinc-400" />
        </div>
        <div className="mt-3 text-3xl font-semibold tracking-tight text-zinc-100 tabular-nums">
          £{avgRate.toFixed(2)}
          <span className="ml-1 text-sm font-normal text-zinc-500">/h</span>
        </div>
        <div className="mt-2 text-xs text-zinc-400">
          Effective rate incl. OT &amp; tips
        </div>
      </div>

      {/* Карточка 4: Цель на месяц */}
      <div className="rounded-xl border border-white/10 bg-[#111113] p-5 transition hover:border-white/20">
        <div className="flex items-center justify-between text-zinc-400">
          <span className="text-xs font-medium uppercase tracking-wider">Monthly Goal</span>
          <div className="flex items-center gap-1.5">
            {!isEditingGoal && (
              <button
                type="button"
                onClick={() => {
                  setGoalInput(String(monthlyGoal));
                  setIsEditingGoal(true);
                }}
                className="rounded p-1 text-zinc-500 transition hover:bg-white/10 hover:text-zinc-200"
                title="Edit monthly goal"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            )}
            <Target className="h-4 w-4 text-emerald-400" />
          </div>
        </div>

        {isEditingGoal ? (
          <div className="mt-3 flex items-center gap-1.5">
            <span className="text-zinc-400">£</span>
            <input
              type="number"
              min="1"
              step="50"
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveGoal();
                if (e.key === 'Escape') setIsEditingGoal(false);
              }}
              className="w-full rounded-md border border-white/20 bg-zinc-900 px-2 py-1 text-sm text-zinc-100 tabular-nums focus:border-emerald-500 focus:outline-none"
              autoFocus
            />
            <button
              type="button"
              onClick={handleSaveGoal}
              className="rounded p-1 text-emerald-400 hover:bg-emerald-500/10"
              title="Save"
            >
              <Check className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsEditingGoal(false)}
              className="rounded p-1 text-zinc-400 hover:bg-white/10"
              title="Cancel"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="mt-3 flex items-baseline justify-between tabular-nums">
            <span className="text-3xl font-semibold tracking-tight text-zinc-100">
              {goalProgress}%
            </span>
            <span className="text-xs text-zinc-400">
              of £{monthlyGoal.toLocaleString()}
            </span>
          </div>
        )}

        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-500"
            style={{ width: `${goalProgress}%` }}
          />
        </div>
        <div className="mt-2 text-xs text-zinc-400 tabular-nums">
          {remaining > 0 ? `£${remaining.toFixed(2)} left to target` : 'Goal reached!'}
        </div>
      </div>
    </section>
  );
}