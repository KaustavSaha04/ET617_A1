// src/utils/AuthContext.js
import React, { useContext, useState, useEffect, createContext } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../firebase';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Logout function
  const logout = async () => {
    try {
      setError(null);
      await signOut(auth);
    } catch (err) {
      console.error('Logout error', err);
      setError(err.message);
      throw err;
    }
  };

  useEffect(() => {
    let mounted = true;
    
    const unsubscribe = onAuthStateChanged(
      auth, 
      (user) => {
        if (mounted) {
          setCurrentUser(user);
          setLoading(false);
          setError(null);
        }
      },
      (err) => {
        if (mounted) {
          console.error('Auth state change error:', err);
          setError(err.message);
          setLoading(false);
        }
      }
    );

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const value = {
    currentUser,
    setCurrentUser, // expose setter for immediate UI update after sign-in/register
    loading,
    error,
    logout,
  };

  // FIXED: Always render children, let individual components handle loading states
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
