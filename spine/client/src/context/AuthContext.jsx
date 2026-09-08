import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../lib/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("spine_token"));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function restoreSession() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { user } = await api.me(token);
        setUser(user);
      } catch {
        localStorage.removeItem("spine_token");
        setToken(null);
      } finally {
        setLoading(false);
      }
    }
    restoreSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function persistSession(nextToken, nextUser) {
    localStorage.setItem("spine_token", nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }

  async function login(email, password) {
    const { token, user } = await api.login({ email, password });
    persistSession(token, user);
  }

  async function register(name, email, password) {
    const { token, user } = await api.register({ name, email, password });
    persistSession(token, user);
  }

  function logout() {
    localStorage.removeItem("spine_token");
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ token, user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside an AuthProvider");
  return ctx;
}
