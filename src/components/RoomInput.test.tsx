import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { RoomInput } from '@/components/RoomInput';

describe('RoomInput', () => {
  it('shows validation error on empty submit', () => {
    render(
      <MemoryRouter>
        <RoomInput />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /open your room/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Enter a room name to continue.'
    );
  });

  it('normalizes spaces and navigates to the room route', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<RoomInput />} />
          <Route path="/office-25" element={<div>Room: office-25</div>} />
        </Routes>
      </MemoryRouter>
    );

    const input = screen.getByPlaceholderText('Enter a room name...');
    fireEvent.change(input, { target: { value: 'Office 25' } });
    fireEvent.click(screen.getByRole('button', { name: /open your room/i }));

    expect(screen.getByText('Room: office-25')).toBeInTheDocument();
  });
});
