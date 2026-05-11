// Dashboard page displayed after successful authentication.
import { useAuth } from '../context/AuthContext';

// Shows a welcome message with the authenticated user's name and email.
const DashboardPage = () => {
  const { user } = useAuth();

  return (
    <div className="dashboard">
      <div className="dashboard-card">
        <h1 className="dashboard-title">Dashboard</h1>

        <div className="user-info">
          <div className="user-avatar">
            {(user?.name?.[0] || user?.email?.[0] || '?').toUpperCase()}
          </div>
          <div className="user-details">
            <h2 className="user-name">Welcome, {user?.name || 'User'}!</h2>
            <p className="user-email">{user?.email}</p>
          </div>
        </div>

        <div className="dashboard-section">
          <h3>Account Information</h3>
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">Name</span>
              <span className="info-value">{user?.name || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Email</span>
              <span className="info-value">{user?.email || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">User ID</span>
              <span className="info-value">{user?.id || user?._id || 'N/A'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
