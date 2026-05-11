// Tests for the LoginPage component (form rendering, validation, submission).
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import LoginPage from '../../pages/LoginPage';
import AuthContext from '../../context/AuthContext';

// Mock react-router-dom's useNavigate to capture navigation calls.
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});

// Helper to render LoginPage wrapped in required providers.
const renderLoginPage = (authOverrides = {}) => {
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
        <MemoryRouter initialEntries={['/login']}>
          <LoginPage />
        </MemoryRouter>
      </AuthContext.Provider>,
    ),
    authValue,
  };
};

describe('LoginPage - user login form and authentication flow', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  // Ensure the form renders all expected input fields.
  it('renders email and password inputs', () => {
    renderLoginPage();

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });

  // Ensure the submit button is visible with the correct label.
  it('renders the Sign In button', () => {
    renderLoginPage();

    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  // Ensure a navigation link to the registration page is present.
  it('shows a link to the register page', () => {
    renderLoginPage();

    const link = screen.getByRole('link', { name: /create one/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', '/register');
  });

  // Simulate a failed login and verify the error message appears.
  it('shows an error message when login fails', async () => {
    const user = userEvent.setup();
    const loginMock = vi.fn().mockRejectedValueOnce({
      response: { data: { message: 'Invalid credentials' } },
    });

    renderLoginPage({ login: loginMock });

    await user.type(screen.getByLabelText(/email/i), 'bad@test.com');
    await user.type(screen.getByLabelText(/password/i), 'wrongpass');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
    });
  });

  // Simulate a successful login and verify navigation to the dashboard.
  it('calls login and navigates to /dashboard on success', async () => {
    const user = userEvent.setup();
    const loginMock = vi.fn().mockResolvedValueOnce({
      token: 'tok123',
      user: { id: '1', email: 'test@test.com' },
    });

    renderLoginPage({ login: loginMock });

    await user.type(screen.getByLabelText(/email/i), 'test@test.com');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith('test@test.com', 'password123');
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });
  });

  // Verify the button shows a loading state and is disabled during submission.
  it('disables the button and shows loading text while submitting', async () => {
    const user = userEvent.setup();
    // Create a login that never resolves to keep the submitting state active.
    const loginMock = vi.fn().mockImplementation(() => new Promise(() => {}));

    renderLoginPage({ login: loginMock });

    await user.type(screen.getByLabelText(/email/i), 'test@test.com');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      const button = screen.getByRole('button', { name: /signing in/i });
      expect(button).toBeDisabled();
    });
  });
});
