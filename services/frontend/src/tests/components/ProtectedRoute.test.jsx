// Tests for the ProtectedRoute component (auth guard behavior).
import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from '../../components/ProtectedRoute';
import AuthContext from '../../context/AuthContext';

// Helper to render ProtectedRoute within a router that has a child route.
const renderProtectedRoute = (authOverrides = {}) => {
  const authValue = {
    user: null,
    loading: false,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    ...authOverrides,
  };

  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route path="/protected" element={<div>Protected Content</div>} />
          </Route>
          <Route path="/login" element={<div>Login Page</div>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
};

describe('ProtectedRoute - route guard for authenticated access', () => {
  // While the session is restoring, a loading spinner should be visible.
  it('shows a spinner while the auth session is loading', () => {
    const { container } = renderProtectedRoute({ loading: true, user: null });

    // The spinner is rendered as a div with className "spinner".
    expect(container.querySelector('.spinner')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  // Unauthenticated users should be redirected to /login.
  it('redirects to /login when no user is authenticated', () => {
    renderProtectedRoute({ loading: false, user: null });

    expect(screen.getByText('Login Page')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  // Authenticated users should see the child route content.
  it('renders child content when the user is authenticated', () => {
    renderProtectedRoute({
      loading: false,
      user: { id: '1', name: 'Test', email: 'test@test.com' },
    });

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });
});
