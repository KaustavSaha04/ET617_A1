import React, { useEffect, useState } from 'react';
import { useAuth } from '../utils/AuthContext';
import { logEvent } from '../utils/clickLogger';
import { useNavigate } from 'react-router-dom';

function Lesson1() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [iframeReady, setIframeReady] = useState(false);
  const videoUrl = "https://www.youtube.com/embed/dQw4w9WgXcQ";

  // Helper to get userId or fallback
  const getUserId = () => currentUser?.uid || 'anonymous';

  // Log page view when currentUser changes or on mount
  useEffect(() => {
    const uid = getUserId();
    logEvent(uid, 'page_view', { page: 'lesson1', path: window.location.pathname });
  }, [currentUser]);

  // Preload video iframe hidden for smoother UX
  useEffect(() => {
    const iframe = document.createElement('iframe');
    iframe.src = videoUrl;
    iframe.style.display = "none";
    iframe.onload = () => setIframeReady(true);
    document.body.appendChild(iframe);
    return () => {
      document.body.removeChild(iframe);
    };
  }, []);

  // When iframe preloading is done, hide loader after a small delay
  useEffect(() => {
    if (iframeReady) {
      const timer = setTimeout(() => setIsLoading(false), 200);
      return () => clearTimeout(timer);
    }
  }, [iframeReady]);

  // Handle quiz answers with event logging
  const handleQuizAnswer = (answer) => {
    const uid = getUserId();
    logEvent(uid, 'quiz_answer', {
      answer,
      question: '1 + 1 = ?',
      correct: answer === '2',
    });
  };

  // Logout logic with navigation
  const handleLogout = async () => {
    try {
      if (logout) await logout();
    } catch (err) {
      console.error('Logout failed', err);
    } finally {
      navigate('/login');
    }
  };

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Lesson 1: Basics</h2>
        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-3 py-1 rounded"
        >
          Logout
        </button>
      </div>
      <p className="mb-4">
        Welcome to lesson 1. Here's a sample video and quiz to begin.
      </p>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <span className="text-gray-500">Loading video...</span>
        </div>
      ) : (
        <div
          style={{ position: 'relative', paddingBottom: '56.25%', height: 0 }}
          className="mb-6"
        >
          <iframe
            src={videoUrl}
            title="Lesson 1 Video"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
            onLoad={() => {
              const uid = getUserId();
              logEvent(uid, 'video_load', { videoUrl });
            }}
          />
        </div>
      )}

      <div className="mt-6">
        <p className="mb-2">Quiz: What is 1 + 1?</p>
        {["1", "2", "3", "4"].map((opt) => (
          <button
            key={opt}
            className="bg-gray-200 px-3 py-1 m-1 rounded"
            onClick={() => handleQuizAnswer(opt)}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

export default Lesson1;
