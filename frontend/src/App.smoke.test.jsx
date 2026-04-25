import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import UnauthorizedPage from './pages/UnauthorizedPage';

describe('Frontend smoke', () => {
  it('renders unauthorized fallback', () => {
    render(<UnauthorizedPage />);
    expect(screen.getByText(/Unauthorized/i)).toBeInTheDocument();
  });
});
