import { createContext, useContext, useEffect, useMemo, useState } from "react";

import api from "../lib/api";

const AuthContext = createContext(null);

const TOKEN_KEY = "dentleads-token";
const USER_KEY = "dentleads-user";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => window.localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    const stored = window.localStorage.getItem(USER_KEY);
    return stored ? JSON.parse(stored) : null;
  });
  const [authReady, setAuthReady] = useState(false);
  const [setupRequired, setSetupRequired] = useState(false);

  useEffect(() => {
    async function loadSetupStatus() {
      try {
        const { data } = await api.get("/auth/setup-status");
        setSetupRequired(Boolean(data.setupRequired));
      } catch (_error) {
        setSetupRequired(false);
      } finally {
        setAuthReady(true);
      }
    }

    loadSetupStatus();
  }, []);

  function persistAuth(nextToken, nextUser) {
    setToken(nextToken);
    setUser(nextUser);
    window.localStorage.setItem(TOKEN_KEY, nextToken);
    window.localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
  }

  function clearAuth() {
    setToken(null);
    setUser(null);
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
  }

  async function login(payload) {
    const { data } = await api.post("/auth/login", payload);
    persistAuth(data.token, data.user);
    setSetupRequired(false);
    return data.user;
  }

  async function register(payload) {
    const { data } = await api.post("/auth/register", payload);
    persistAuth(data.token, data.user);
    setSetupRequired(false);
    return data.user;
  }

  const value = useMemo(
    () => ({
      authReady,
      isAuthenticated: Boolean(token),
      login,
      logout: clearAuth,
      register,
      setupRequired,
      token,
      user,
    }),
    [authReady, setupRequired, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}

