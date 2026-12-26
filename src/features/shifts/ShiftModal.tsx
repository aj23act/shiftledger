import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, Moon, Sparkles } from 'lucide-react';
import type { Shift } from '../../domain/types';
import { calculateShiftPay, parseTimeToMinutes } from '../../domain/pay';

const MINUTES_IN_DAY = 24 * 60;

const shiftSchema = z
  .object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Enter a valid date (YYYY-MM-DD)'),
    start: z.string().regex(/^\d{2}:\d{2}$/, 'Enter start time (HH:mm)'),
    end: z.string().regex(/^\d{2}:\d{2}$/, 'Enter end time (HH:mm)'),
    breakMinutes: z.coerce
      .number()
      .min(0, 'Break cannot be negative')
      .max(600, 'Break looks too long'),
    place: z.string().trim().min(2, 'Venue name is required'),
    hourlyRate: z.coerce.number().positive('Rate must be greater than £0'),
    tips: z.coerce.number().min(0, 'Tips cannot be negative'),
    notes: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    const startMin = parseTimeToMinutes(data.start);
    let endMin = parseTimeToMinutes(data.end);
    if (endMin < startMin) endMin += MINUTES_IN_DAY;
    const grossMinutes = endMin - startMin;

    if (grossMinutes === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['end'],
        message: 'End time must differ from start time',
      });
    } else if (data.breakMinutes > grossMinutes) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['breakMinutes'],
        message: 'Break cannot exceed shift length',
      });
    }
  });

type ShiftFormInput = z.input<typeof shiftSchema>;
type ShiftFormOutput = z.output<typeof shiftSchema>;

interface ShiftModalProps {
  isOpen: boolean;
  editingShift: Shift | null;
  defaultMonth: string; // например "2026-12"
  onClose: () => void;
  onSave: (shift: Shift) => void;
}

export function ShiftModal({
  isOpen,
  editingShift,
  defaultMonth,
  onClose,
  onSave,
}: ShiftModalProps) {
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<ShiftFormInput, unknown, ShiftFormOutput>({
    resolver: zodResolver(shiftSchema),
    mode: 'onChange',
    defaultValues: {
      date: `${defaultMonth}-26`,
      start: '17:00',
      end: '01:00',
      breakMinutes: 30,
      place: '',
      hourlyRate: 14.5,
      tips: 0,
      notes: '',
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    if (editingShift) {
      reset({
        date: editingShift.date,
        start: editingShift.start,
        end: editingShift.end,
        breakMinutes: editingShift.breakMinutes,
        place: editingShift.place,
        hourlyRate: editingShift.hourlyRate,
        tips: editingShift.tips,
        notes: editingShift.notes ?? '',
      });
    } else {
      reset({
        date: `${defaultMonth}-26`,
        start: '17:00',
        end: '01:00',
        breakMinutes: 30,
        place: '',
        hourlyRate: 14.5,
        tips: 0,
        notes: '',
      });
    }
  }, [isOpen, editingShift, defaultMonth, reset]);

  const watched = watch();

  const livePreview = useMemo(() => {
    const startValid = /^\d{2}:\d{2}$/.test(String(watched.start || ''));
    const endValid = /^\d{2}:\d{2}$/.test(String(watched.end || ''));
    const rate = Number(watched.hourlyRate);
    if (!startValid || !endValid || !Number.isFinite(rate) || rate <= 0) {
      return null;
    }

    return calculateShiftPay({
      start: String(watched.start),
      end: String(watched.end),
      breakMinutes: Number(watched.breakMinutes) || 0,
      hourlyRate: rate,
      tips: Number(watched.tips) || 0,
    });
  }, [watched.start, watched.end, watched.breakMinutes, watched.hourlyRate, watched.tips]);

  if (!isOpen) return null;

  const onSubmit = (values: ShiftFormOutput) => {
    const shift: Shift = {
      id: editingShift ? editingShift.id : `shift-${Date.now()}`,
      date: values.date,
      start: values.start,
      end: values.end,
      breakMinutes: values.breakMinutes,
      place: values.place,
      hourlyRate: values.hourlyRate,
      tips: values.tips,
      notes: values.notes?.trim() || undefined,
    };
    onSave(shift);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shift-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#111113] shadow-2xl">
        {/* Заголовок */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <h2 id="shift-modal-title" className="text-base font-semibold text-zinc-100">
            {editingShift ? 'Edit Shift' : 'Add New Shift'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-zinc-100"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Форма */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 px-6 py-5" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Date */}
            <div data-field="date">
              <label htmlFor="shift-date" className="mb-1.5 block text-xs font-medium text-zinc-400">
                Date
              </label>
              <input
                id="shift-date"
                type="date"
                {...register('date')}
                className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 tabular-nums focus:border-emerald-500 focus:outline-none"
              />
              {errors.date && (
                <span data-error="date" className="mt-1 block text-xs text-red-400">
                  {errors.date.message}
                </span>
              )}
            </div>

            {/* Place */}
            <div data-field="place">
              <label htmlFor="shift-place" className="mb-1.5 block text-xs font-medium text-zinc-400">
                Venue / Place
              </label>
              <input
                id="shift-place"
                type="text"
                placeholder="e.g. Royal Garden Hotel"
                {...register('place')}
                className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none"
              />
              {errors.place && (
                <span data-error="place" className="mt-1 block text-xs text-red-400">
                  {errors.place.message}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {/* Start */}
            <div data-field="start">
              <label htmlFor="shift-start" className="mb-1.5 block text-xs font-medium text-zinc-400">
                Start
              </label>
              <input
                id="shift-start"
                type="time"
                {...register('start')}
                className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 tabular-nums focus:border-emerald-500 focus:outline-none"
              />
              {errors.start && (
                <span data-error="start" className="mt-1 block text-xs text-red-400">
                  {errors.start.message}
                </span>
              )}
            </div>

            {/* End */}
            <div data-field="end">
              <label htmlFor="shift-end" className="mb-1.5 block text-xs font-medium text-zinc-400">
                End
              </label>
              <input
                id="shift-end"
                type="time"
                {...register('end')}
                className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 tabular-nums focus:border-emerald-500 focus:outline-none"
              />
              {errors.end && (
                <span data-error="end" className="mt-1 block text-xs text-red-400">
                  {errors.end.message}
                </span>
              )}
            </div>

            {/* Break */}
            <div data-field="breakMinutes">
              <label htmlFor="shift-break" className="mb-1.5 block text-xs font-medium text-zinc-400">
                Break (min)
              </label>
              <input
                id="shift-break"
                type="number"
                min="0"
                step="5"
                {...register('breakMinutes')}
                className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 tabular-nums focus:border-emerald-500 focus:outline-none"
              />
              {errors.breakMinutes && (
                <span data-error="breakMinutes" className="mt-1 block text-xs text-red-400">
                  {errors.breakMinutes.message}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Rate */}
            <div data-field="hourlyRate">
              <label htmlFor="shift-rate" className="mb-1.5 block text-xs font-medium text-zinc-400">
                Hourly Rate (£)
              </label>
              <input
                id="shift-rate"
                type="number"
                min="0.01"
                step="0.01"
                {...register('hourlyRate')}
                className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 tabular-nums focus:border-emerald-500 focus:outline-none"
              />
              {errors.hourlyRate && (
                <span data-error="hourlyRate" className="mt-1 block text-xs text-red-400">
                  {errors.hourlyRate.message}
                </span>
              )}
            </div>

            {/* Tips */}
            <div data-field="tips">
              <label htmlFor="shift-tips" className="mb-1.5 block text-xs font-medium text-zinc-400">
                Tips (£)
              </label>
              <input
                id="shift-tips"
                type="number"
                min="0"
                step="0.5"
                {...register('tips')}
                className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 tabular-nums focus:border-emerald-500 focus:outline-none"
              />
              {errors.tips && (
                <span data-error="tips" className="mt-1 block text-xs text-red-400">
                  {errors.tips.message}
                </span>
              )}
            </div>
          </div>

          {/* Notes */}
          <div data-field="notes">
            <label htmlFor="shift-notes" className="mb-1.5 block text-xs font-medium text-zinc-400">
              Notes (optional)
            </label>
            <input
              id="shift-notes"
              type="text"
              placeholder="e.g. Banquet event, late finish"
              {...register('notes')}
              className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {/* Живой предпросмотр расчёта (Live Pay Preview) */}
          {livePreview && (
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Live Pay Preview</span>
                  {livePreview.isOvernight && (
                    <span className="ml-1 inline-flex items-center gap-0.5 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-400">
                      <Moon className="h-2.5 w-2.5" />
                      Overnight
                    </span>
                  )}
                </div>
                <span className="text-lg font-semibold text-emerald-400 tabular-nums">
                  £{livePreview.totalPay.toFixed(2)}
                </span>
              </div>
              <div className="mt-1 text-xs text-zinc-400 tabular-nums">
                {livePreview.paidHours.toFixed(1)}h paid · {livePreview.regularHours.toFixed(1)}h base
                {livePreview.overtimeHours > 0 && ` · ${livePreview.overtimeHours.toFixed(1)}h OT (1.5x)`}
                {Number(watched.tips) > 0 && ` · £${Number(watched.tips).toFixed(2)} tips`}
              </div>
            </div>
          )}

          {/* Кнопки */}
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-zinc-300 transition hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-zinc-950 transition hover:bg-emerald-400"
            >
              {editingShift ? 'Save Changes' : 'Add Shift'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}