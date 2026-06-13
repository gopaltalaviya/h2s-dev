import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PreferencesForm } from '@/components/PreferencesForm';

describe('PreferencesForm', () => {
  it('renders accessible labelled controls', () => {
    render(<PreferencesForm onSubmit={() => {}} loading={false} />);
    expect(screen.getByLabelText(/Days/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Total budget/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Diet/)).toBeInTheDocument();
  });

  it('submits a valid, parsed request', async () => {
    const onSubmit = vi.fn();
    render(<PreferencesForm onSubmit={onSubmit} loading={false} />);
    await userEvent.click(screen.getByRole('button', { name: /Generate plan/ }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    const arg = onSubmit.mock.calls[0]![0];
    expect(arg.days).toBe(3);
    expect(arg.mealsPerDay).toContain('breakfast');
  });

  it('shows an error and blocks submit when no meals are selected', async () => {
    const onSubmit = vi.fn();
    render(<PreferencesForm onSubmit={onSubmit} loading={false} />);
    // Uncheck all three meal slots.
    for (const slot of ['Breakfast', 'Lunch', 'Dinner']) {
      await userEvent.click(screen.getByRole('checkbox', { name: slot }));
    }
    await userEvent.click(screen.getByRole('button', { name: /Generate plan/ }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('disables the button while loading', () => {
    render(<PreferencesForm onSubmit={() => {}} loading={true} />);
    expect(screen.getByRole('button', { name: /Generating/ })).toBeDisabled();
  });
});
