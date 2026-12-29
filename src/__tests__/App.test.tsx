import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import Home from '../screens/Home';

describe('Home Screen UI', () => {
  it('renders all main menu items', () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );
    expect(screen.getByText('Coloring Book')).toBeInTheDocument();
    expect(screen.getByText('Free Drawing')).toBeInTheDocument();
    expect(screen.getByText('My Gallery')).toBeInTheDocument();
    expect(screen.getByText('Settings')).toBeInTheDocument();
  });
});
