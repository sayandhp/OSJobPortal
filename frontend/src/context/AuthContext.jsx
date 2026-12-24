import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiRequest, getStoredTokens, setStoredTokens } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const tokens = getStoredTokens();
    if (!tokens?.access) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const me = await apiRequest("/auth/me/");
      setUser(me);
    } catch {
      setStoredTokens(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (email, password) => {
    const data = await apiRequest("/auth/login/", {
      method: "POST",
      body: { email, password },
      auth: false,
    });
    setStoredTokens(data.tokens);
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await apiRequest("/auth/register/", {
      method: "POST",
      body: payload,
      auth: false,
    });
    setStoredTokens(data.tokens);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    const tokens = getStoredTokens();
    try {
      if (tokens?.refresh) {
        await apiRequest("/auth/logout/", {
          method: "POST",
          body: { refresh: tokens.refresh },
        });
      }
    } catch {
      // ignore errors on logout
    }
    setStoredTokens(null);
    setUser(null);
  };

  const refreshProfile = async () => {
    const me = await apiRequest("/auth/me/");
    setUser(me);
    return me;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isEmployer: user?.role === "employer",
        isJobSeeker: user?.role === "job_seeker",
        login,
        register,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
