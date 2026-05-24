import React, { createContext, useState, useEffect, useContext } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    return localStorage.getItem('playmatch_user') || null;
  });
  
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (user) {
      const savedHistory = localStorage.getItem(`playmatch_history_${user}`);
      setHistory(savedHistory ? JSON.parse(savedHistory) : []);
    } else {
      setHistory([]);
    }
  }, [user]);

  const login = (username) => {
    if (!username.trim()) return;
    setUser(username);
    localStorage.setItem('playmatch_user', username);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('playmatch_user');
    setHistory([]);
  };

  const addSearch = (query) => {
    if (!user || !query.trim()) return;
    setHistory(prev => {
      const filtered = prev.filter(q => q.toLowerCase() !== query.trim().toLowerCase());
      const newHistory = [query.trim(), ...filtered].slice(0, 5);
      localStorage.setItem(`playmatch_history_${user}`, JSON.stringify(newHistory));
      return newHistory;
    });
  };

  return (
    <AuthContext.Provider value={{ user, history, login, logout, addSearch }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
