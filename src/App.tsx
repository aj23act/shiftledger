import { useMemo, useState } from 'react';
import { addMonths, format, parse, subMonths } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { Shift } from './domain/types';
import {
  loadMonthlyGoal,
  loadShifts,
  saveMonthlyGoal,
  saveShifts,
} from './storage/shiftsStorage';
import { DashboardCards } from './features/dashboard/DashboardCards';
import { ShiftsTable } from './features/shifts/ShiftsTable';
import { ShiftModal } from './features/shifts/ShiftModal';

function App() {
  const [shifts, setShifts] = useState<Shift[]>(() => loadShifts());
  const [monthlyGoal, setMonthlyGoal] = useState<number>(() => loadMonthlyGoal());
  const [currentMonth, setCurrentMonth] = useState<string>('2026-12');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingShift, setEditingShift] = useState<Shift | null>(null);

  const monthDate = parse(currentMonth, 'yyyy-MM', new Date());

  const monthShifts = useMemo(
    () => shifts.filter((shift) => shift.date.startsWith(currentMonth)),
    [shifts, currentMonth]
  );

  const handleGoalChange = (newGoal: number) => {
    setMonthlyGoal(newGoal);
    saveMonthlyGoal(newGoal);
  };

  const handleOpenCreate = () => {
    setEditingShift(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (shift: Shift) => {
    setEditingShift(shift);
    setIsModalOpen(true);
  };

  const handleSaveShift = (saved: Shift) => {
    const exists = shifts.some((s) => s.id === saved.id);
    const updated = exists
      ? shifts.map((s) => (s.id === saved.id ? saved : s))
      : [...shifts, saved];

    setShifts(updated);
    saveShifts(updated);
    setCurrentMonth(saved.date.slice(0, 7));
  };

  const handleDeleteShift = (id: string) => {
    const updated = shifts.filter((shift) => shift.id !== id);
    setShifts(updated);
    saveShifts(updated);
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      <header className="sticky top-0 z-10 border-b border-white/10 bg-[#09090b]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-sm font-bold text-emerald-400">
              SL
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight text-zinc-100">
                ShiftLedger
              </h1>
              <p className="text-xs text-zinc-500">Precision Shift &amp; Pay Tracker</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center rounded-lg border border-white/10 bg-[#111113] px-1 py-1">
              <button
                type="button"
                onClick={() => setCurrentMonth(format(subMonths(monthDate, 1), 'yyyy-MM'))}
                className="rounded-md p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-zinc-100"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="min-w-[130px] text-center text-sm font-medium text-zinc-200 tabular-nums">
                {format(monthDate, 'MMMM yyyy')}
              </span>
              <button
                type="button"
                onClick={() => setCurrentMonth(format(addMonths(monthDate, 1), 'yyyy-MM'))}
                className="rounded-md p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-zinc-100"
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleOpenCreate}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-sm font-medium text-zinc-950 transition hover:bg-emerald-400"
            >
              <Plus className="h-4 w-4" />
              <span>Add Shift</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <DashboardCards
          shifts={monthShifts}
          monthlyGoal={monthlyGoal}
          onGoalChange={handleGoalChange}
        />

        <ShiftsTable
          shifts={monthShifts}
          onEdit={handleOpenEdit}
          onDelete={handleDeleteShift}
        />
      </main>

      <ShiftModal
        isOpen={isModalOpen}
        editingShift={editingShift}
        defaultMonth={currentMonth}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveShift}
      />
    </div>
  );
}

export default App;