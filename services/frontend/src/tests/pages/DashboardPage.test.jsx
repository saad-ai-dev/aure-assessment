// Tests for the DashboardPage component (user info display).
import React from 'react';
import { render, screen } from '@testing-library/react';
import DashboardPage from '../../pages/DashboardPage';
import AuthContext from '../../context/AuthContext';

// Helper to render DashboardPage with a mock auth context user.
const renderDashboard = (user) => {
  const authValue = {
    user,
    loading: false,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  };

  return render(
    <AuthContext.Provider value={authValue}>
      <DashboardPage />
    </AuthContext.Provider>,
  );
};

describe('DashboardPage - authenticated user profile display', () => {
  const mockUser = {
    id: 'user-42',
    name: 'Alice Smith',
    email: 'alice@example.com',
  };

  // Verify the user's name is displayed (in the welcome heading and info grid).
  it('renders the user name', () => {
    renderDashboard(mockUser);

    const nameElements = screen.getAllByText(/alice smith/i);
    expect(nameElements.length).toBeGreaterThanOrEqual(1);
  });

  // Verify the user's email is displayed (in the profile section and info grid).
  it('renders the user email', () => {
    renderDashboard(mockUser);

    const emailElements = screen.getAllByText('alice@example.com');
    expect(emailElements.length).toBeGreaterThanOrEqual(1);
  });

  // Verify the avatar shows the uppercase first letter of the user's name.
  it('renders an avatar with the first letter of the user name', () => {
    renderDashboard(mockUser);

    expect(screen.getByText('A')).toBeInTheDocument();
  });

  // Verify the user ID is shown in the account information section.
  it('renders the user ID', () => {
    renderDashboard(mockUser);

    expect(screen.getByText('user-42')).toBeInTheDocument();
  });
});
