// Main layout component with a top navigation bar and a content outlet.
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Renders the shared navbar and an Outlet for nested route content.
const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Log the user out and redirect them to the login page.
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="layout">
      <nav className="navbar">
        <Link to="/" className="navbar-brand">
          Aurelexa
        </Link>

        <div className="navbar-actions">
          {user ? (
            <>
              <span className="navbar-user">{user.email}</span>
              <button onClick={handleLogout} className="btn btn-outline">
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-outline">
              Login
            </Link>
          )}
        </div>
      </nav>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
