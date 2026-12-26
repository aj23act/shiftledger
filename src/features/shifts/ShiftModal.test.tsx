import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ShiftModal } from './ShiftModal';

describe('ShiftModal', () => {
  it('показывает ошибку валидации, если не заполнено место работы', async () => {
    const onSave = vi.fn();
    const onClose = vi.fn();

    render(
      <ShiftModal
        isOpen={true}
        editingShift={null}
        defaultMonth="2026-12"
        onClose={onClose}
        onSave={onSave}
      />
    );

    const submitButton = screen.getByRole('button', { name: /add shift/i });
    fireEvent.click(submitButton);

    const error = await screen.findByText(/venue name is required/i);
    expect(error).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });
});