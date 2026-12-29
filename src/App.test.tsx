import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('Maintenance OS App', () => {
  it('renders Today Bento dashboard and navigates across all tabs', () => {
    render(<App />);
    expect(screen.getByText('Maintenance OS')).toBeInTheDocument();
    expect(screen.getByText('Daily Habits')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Savings' }));
    expect(screen.getByText('TOTAL SAVED & INVESTED')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Meals' }));
    expect(screen.getByText('Weekly Shopping List')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Resolutions' }));
    expect(screen.getByText('Yearly Resolutions')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Review' }));
    expect(screen.getByText('Weekly Review')).toBeInTheDocument();
  });
});
