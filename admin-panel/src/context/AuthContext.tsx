'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface User {
  id?: string;
  name?: string;
  email?: string;
}

interface AuthContextValue {
  user: User | null;
  login: (u: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  const login = (u: User) => {
    setUser(u);
    // persistencia opcional: localStorage.setItem('user', JSON.stringify(u));
  };

  const logout = () => {
    setUser(null);
    // limpiar persistencia si la usas
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
};

export default AuthContext;
