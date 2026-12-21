import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { SearchForm } from '../features/flights/components/SearchForm';

describe('SearchForm', () => {
  it('calls onSearch with Hyderabad, Delhi, date and bank', () => {
    const onSearch = vi.fn();
    render(<SearchForm onSearch={onSearch} loading={false} />);
    fireEvent.click(screen.getByText('Search Flights'));
    expect(onSearch).toHaveBeenCalledWith('Hyderabad', 'Delhi', '2026-12-25', 'HDFC');
  });
});