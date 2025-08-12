import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import { logEvent } from '../utils/clickLogger';

function Dashboard() {
  const { currentUser } = useAuth();

  const getUserId = () => currentUser?.uid || 'anonymous';

  useEffect(() => {
    const uid = getUserId();
    logEvent(uid, 'page_view', { page: 'dashboard', path: window.location.pathname });
  }, [currentUser]);

  const handleLinkClick = () => {
    const uid = getUserId();
    logEvent(uid, 'link_click', { target: '/lesson/1', label: 'Go to Lesson 1' });
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl mb-4">Welcome, {currentUser?.email}</h1>
      <Link
        className="text-blue-600 underline"
        to="/lesson/1"
        onClick={handleLinkClick}
      >
        Go to Lesson 1
      </Link>
    </div>
  );
}

export default Dashboard;
