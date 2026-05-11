// Tests for the Layout component (navbar rendering, auth-aware UI).
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Layout from '../../components/Layout';
import AuthContext from '../../context/AuthContext';

// Mock react-router-dom's useNavigate to capture navigation calls.
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});

// Helper to render Layout within a router with mock auth context.
const renderLayout = (authOverrides = {}) => {
  const authValue = {
    user: null,
    loading: false,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    ...authOverrides,
  };

  return {
    ...render(
      <AuthContext.Provider value={authValue}>
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<div>Page Content</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>,
    ),
    authValue,
  };
};

describe('Layout - shared navbar and content outlet', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  // The brand name "Aurelexa" should always be visible in the navbar.
  it('renders the brand name "Aurelexa"', () => {
    renderLayout();

    expect(screen.getByText('Aurelexa')).toBeInTheDocument();
  });

  // When no user is logged in, the navbar should show a Login link.
  it('shows a Login link when the user is not authenticated', () => {
    renderLayout({ user: null });

    expect(screen.getByRole('link', { name: /login/i })).toBeInTheDocument();
  });

  // When a user is logged in, the navbar should show their email and a logout button.
  it('shows user email and Logout button when authenticated', () => {
    renderLayout({
      user: { id: '1', name: 'Alice', email: 'alice@example.com' },
    });

    expect(screen.getByText('alice@example.com')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /logout/i })).toBeInTheDocument();
  });

  // Clicking the Logout button should call logout and navigate to /login.
  it('calls logout and navigates to /login on logout click', async () => {
    const user = userEvent.setup();
    const logoutMock = vi.fn();

    renderLayout({
      user: { id: '1', name: 'Alice', email: 'alice@example.com' },
      logout: logoutMock,
    });

    await user.click(screen.getByRole('button', { name: /logout/i }));

    expect(logoutMock).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith('/login');
  });
});
