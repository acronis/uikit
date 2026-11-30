import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';

import { FilterSearchDemo } from '../../../apps/docs/src/components/demos-react/filter-search';

afterEach(() => vi.useRealTimers());

it.each([
  { range: 'a same-day range', days: [7] },
  { range: 'a multi-day range', days: [7, 15] },
])('shows the Period chip after applying $range', async ({ days }) => {
  vi.setSystemTime(new Date(2026, 6, 1));
  const user = userEvent.setup();
  render(<FilterSearchDemo />);

  await user.click(screen.getByRole('button', { name: 'Table filters' }));
  await user.click(screen.getByRole('button', { name: 'Period' }));
  const firstMonth = screen.getAllByRole('grid')[0];
  const calendar = firstMonth.closest<HTMLElement>('[role="dialog"]')!;

  for (const day of days) {
    await user.click(within(firstMonth).getByText(String(day)));
  }
  await user.click(within(calendar).getByRole('button', { name: 'Apply' }));
  expect(
    screen.queryByRole('button', { name: 'Remove period filter' })
  ).not.toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Apply' }));

  const start = new Date(2026, 6, days[0]).toLocaleDateString();
  const end = new Date(2026, 6, days[days.length - 1]).toLocaleDateString();
  expect(screen.getByText(`Period: ${start} – ${end}`)).toBeVisible();
  expect(
    screen.getByRole('button', { name: 'Remove period filter' })
  ).toBeEnabled();
});
