// Tests for the RegisterPage component (form rendering, validation, submission).
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import RegisterPage from '../../pages/RegisterPage';
import AuthContext from '../../context/AuthContext';

// Mock react-router-dom's useNavigate to capture navigation calls.
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});

// Helper to render RegisterPage wrapped in required providers.
const renderRegisterPage = (authOverrides = {}) => {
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
        <MemoryRouter initialEntries={['/register']}>
          <RegisterPage />
        </MemoryRouter>
      </AuthContext.Provider>,
    ),
    authValue,
  };
};

describe('RegisterPage - user registration form and account creation flow', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  // Ensure the form renders all expected input fields.
  it('renders name, email, and password inputs', () => {
    renderRegisterPage();

    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });

  // Ensure the submit button is visible with the correct label.
  it('renders the Create Account button', () => {
    renderRegisterPage();

    expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
  });

  // Ensure a navigation link to the login page is present.
  it('shows a link to the login page', () => {
    renderRegisterPage();

    const link = screen.getByRole('link', { name: /sign in/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', '/login');
  });

  // Simulate a failed registration and verify the error message appears.
  it('shows an error message when registration fails', async () => {
    const user = userEvent.setup();
    const registerMock = vi.fn().mockRejectedValueOnce({
      response: { data: { message: 'Email already in use' } },
    });

    renderRegisterPage({ register: registerMock });

    await user.type(screen.getByLabelText(/full name/i), 'Jane Doe');
    await user.type(screen.getByLabelText(/email/i), 'jane@test.com');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(screen.getByText('Email already in use')).toBeInTheDocument();
    });
  });

  // Simulate a successful registration and verify navigation to the dashboard.
  it('calls register and navigates to /dashboard on success', async () => {
    const user = userEvent.setup();
    const registerMock = vi.fn().mockResolvedValueOnce({
      token: 'tok456',
      user: { id: '2', name: 'Jane Doe', email: 'jane@test.com' },
    });

    renderRegisterPage({ register: registerMock });

    await user.type(screen.getByLabelText(/full name/i), 'Jane Doe');
    await user.type(screen.getByLabelText(/email/i), 'jane@test.com');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(registerMock).toHaveBeenCalledWith('Jane Doe', 'jane@test.com', 'password123');
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });
  });
});
