# ShiftLedger — Precision Shift & Pay Tracker

A dark-mode SaaS dashboard built for hospitality and agency workers to log shifts, track overnight and overtime pay accurately, and monitor monthly income goals.

**Live Demo:** https://aj23act.github.io/shiftledger/

## Key Features
- **Live Pay Preview:** Real-time calculation while entering shift details (base hours, unpaid breaks, overnight shifts crossing midnight, 1.5x overtime over 8h, and tips).
- **Strict Form Validation:** Built with React Hook Form and Zod (`data-field` / `data-error` attributes for accessible testing).
- **KPI Dashboard:** Dynamic monthly totals for net earned, worked hours, effective hourly rate, and an inline-editable monthly target.
- **Interactive Shift Table:** Search by venue/notes/date, filter by venue, sort by date/pay/rate, plus visual indicators for overnight and overtime shifts.
- **Clean Architecture:** All pay calculation logic lives in pure TypeScript functions under `src/domain/`, completely decoupled from React.
- **Persistence:** Abstracted `localStorage` layer (`src/storage/`) ready to be swapped for a backend/API.

## Tech Stack
- **Frontend:** React, TypeScript, Vite, Tailwind CSS v4
- **Forms & Validation:** React Hook Form, Zod
- **Dates & Icons:** date-fns, Lucide React
- **Testing:** Vitest, React Testing Library

## Getting Started

```bash
npm install
npm run dev