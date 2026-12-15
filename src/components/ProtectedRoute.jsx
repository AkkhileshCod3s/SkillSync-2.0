
import { useLocation, Link } from 'react-router-dom';
import { useApp } from '../AppContext';
import { Button, TaglineBadge } from './ui';
import { Lock } from '../assets/icons';

export default function ProtectedRoute({ children }) {
  const { currentUserId } = useApp();
  const location = useLocation();

  if (!currentUserId) {
    return (
      <main className="protected-page">
        <div className="protected-card">
          <div className="protected-card__icon">
            <Lock size={25} strokeWidth={1.8} />
          </div>

          <TaglineBadge icon={<Lock size={15} />}>
            Account required
          </TaglineBadge>

          <h2 className="protected-card__title">
            Please log in to continue
          </h2>

          <p className="protected-card__description">
            You need to be logged in to access this page.
            Log in or create a new account to manage your
            swaps, connections and sessions.
          </p>

          <div className="protected-card__actions">
            <Link to="/login" state={{ from: location }}>
              <Button variant="primary" arrow>
                Log in
              </Button>
            </Link>

            <Link to="/signup" state={{ from: location }}>
              <Button variant="outline">
                Create account
              </Button>
            </Link>
          </div>

          <p className="protected-card__footer">
            New to SkillSync? Create your account and start learning.
          </p>
        </div>
      </main>
    );
  }

  return children;
}
