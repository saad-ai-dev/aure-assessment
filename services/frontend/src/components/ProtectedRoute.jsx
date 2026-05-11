// Route guard that restricts access to authenticated users only.
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Renders child routes if the user is logged in, otherwise redirects to /login.
const ProtectedRoute = () => {
  const { user, loading } = useAuth();

  // Show a loading spinner while the session is being restored.
  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner" />
      </div>
    );
  }

  // Redirect unauthenticated visitors to the login page.
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
