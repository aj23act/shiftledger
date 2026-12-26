import { useMemo, useState } from 'react';
import { Search, Moon, Pencil, Trash2, ArrowUpDown, CalendarX2 } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import type { Shift } from '../../domain/types';
import { calculateShiftPay } from '../../domain/pay';

interface ShiftsTableProps {
  shifts: Shift[];
  onEdit: (shift: Shift) => void;
  onDelete: (id: string) => void;
}

type SortField = 'date' | 'totalPay' | 'hourlyRate';
type SortDirection = 'asc' | 'desc';

export function ShiftsTable({ shifts, onEdit, onDelete }: ShiftsTableProps) {
  const [search, setSearch] = useState('');
  const [placeFilter, setPlaceFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const uniquePlaces = useMemo(() => {
    const places = Array.from(new Set(shifts.map((s) => s.place)));
    return places.sort();
  }, [shifts]);

  const enrichedAndFiltered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return shifts
      .map((shift) => ({
        shift,
        pay: calculateShiftPay(shift),
      }))
      .filter(({ shift }) => {
        const matchesPlace = placeFilter === 'all' || shift.place === placeFilter;
        const matchesSearch =
          !query ||
          shift.place.toLowerCase().includes(query) ||
          (shift.notes && shift.notes.toLowerCase().includes(query)) ||
          shift.date.includes(query);
        return matchesPlace && matchesSearch;
      })
      .sort((a, b) => {
        let comparison = 0;
        if (sortField === 'date') {
          comparison = a.shift.date.localeCompare(b.shift.date);
        } else if (sortField === 'totalPay') {
          comparison = a.pay.totalPay - b.pay.totalPay;
        } else if (sortField === 'hourlyRate') {
          comparison = a.shift.hourlyRate - b.shift.hourlyRate;
        }
        return sortDirection === 'asc' ? comparison : -comparison;
      });
  }, [shifts, search, placeFilter, sortField, sortDirection]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  return (
    <section className="rounded-xl border border-white/10 bg-[#111113]">
      {/* Панель поиска и фильтров */}
      <div className="flex flex-col gap-3 border-b border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search place, date, notes..."
            className="w-full rounded-lg border border-white/10 bg-zinc-900/80 py-2 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={placeFilter}
            onChange={(e) => setPlaceFilter(e.target.value)}
            className="rounded-lg border border-white/10 bg-zinc-900/80 px-3 py-2 text-sm text-zinc-200 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">All venues ({shifts.length})</option>
            {uniquePlaces.map((place) => (
              <option key={place} value={place}>
                {place}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => toggleSort('date')}
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-2 text-xs font-medium transition ${
              sortField === 'date'
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                : 'border-white/10 bg-zinc-900/80 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Date
            <ArrowUpDown className="h-3 w-3" />
          </button>

          <button
            type="button"
            onClick={() => toggleSort('totalPay')}
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-2 text-xs font-medium transition ${
              sortField === 'totalPay'
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                : 'border-white/10 bg-zinc-900/80 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Pay
            <ArrowUpDown className="h-3 w-3" />
          </button>

          <button
            type="button"
            onClick={() => toggleSort('hourlyRate')}
            className={`flex items-center gap-1 rounded-lg border px-2.5 py-2 text-xs font-medium transition ${
              sortField === 'hourlyRate'
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                : 'border-white/10 bg-zinc-900/80 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Rate
            <ArrowUpDown className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Таблица */}
      {enrichedAndFiltered.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
          <CalendarX2 className="h-8 w-8 text-zinc-600" />
          <p className="mt-3 text-sm font-medium text-zinc-300">No shifts found</p>
          <p className="mt-1 text-xs text-zinc-500">
            Try changing filters or click &ldquo;Add Shift&rdquo; to log a new one.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs font-medium uppercase tracking-wider text-zinc-500">
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Venue</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3 text-right">Paid Hrs</th>
                <th className="px-4 py-3 text-right">Rate</th>
                <th className="px-4 py-3 text-right">Tips</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {enrichedAndFiltered.map(({ shift, pay }) => (
                <tr
                  key={shift.id}
                  className="group transition hover:bg-white/[0.03]"
                >
                  <td className="px-4 py-3.5 text-zinc-300 tabular-nums whitespace-nowrap">
                    {format(parseISO(shift.date), 'EEE, d MMM')}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-medium text-zinc-100">{shift.place}</div>
                    {shift.notes && (
                      <div className="mt-0.5 text-xs text-zinc-500">{shift.notes}</div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-zinc-300 tabular-nums whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <span>
                        {shift.start} – {shift.end}
                      </span>
                      {pay.isOvernight && (
                        <span
                          className="inline-flex items-center gap-0.5 rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-400"
                          title="Overnight shift"
                        >
                          <Moon className="h-2.5 w-2.5" />
                          +1d
                        </span>
                      )}
                    </div>
                    {shift.breakMinutes > 0 && (
                      <div className="text-xs text-zinc-500">{shift.breakMinutes}m break</div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums whitespace-nowrap">
                    <div className="text-zinc-200">{pay.paidHours.toFixed(1)}h</div>
                    {pay.overtimeHours > 0 && (
                      <div className="text-[11px] text-emerald-400">
                        +{pay.overtimeHours.toFixed(1)}h OT
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right text-zinc-300 tabular-nums whitespace-nowrap">
                    £{shift.hourlyRate.toFixed(2)}
                  </td>
                  <td className="px-4 py-3.5 text-right text-zinc-400 tabular-nums whitespace-nowrap">
                    {shift.tips > 0 ? `£${shift.tips.toFixed(2)}` : '—'}
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold text-emerald-400 tabular-nums whitespace-nowrap">
                    £{pay.totalPay.toFixed(2)}
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1 opacity-70 transition group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => onEdit(shift)}
                        className="rounded-md p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-zinc-100"
                        title="Edit shift"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(shift.id)}
                        className="rounded-md p-1.5 text-zinc-400 transition hover:bg-red-500/15 hover:text-red-400"
                        title="Delete shift"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}