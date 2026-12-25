import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import * as authApi from "../api/auth";
import { setUnauthorizedHandler } from "../api/client";
import { getApiErrorMessage } from "../api/errors";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [sessionExpired, setSessionExpired] = useState(false);

  const refreshAuth = useCallback(async () => {
    setLoading(true);
    setAuthError("");

    try {
      const currentUser = await authApi.getMe();
      setUser(currentUser);
      return currentUser;
    } catch (err) {
      setUser(null);

      if (err?.status !== 401) {
        setAuthError(
          getApiErrorMessage(err, "بررسی وضعیت نشست کاربر ممکن نشد."),
        );
      }

      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  useEffect(() => {
    setUnauthorizedHandler((details) => {
      setUser(null);
      setAuthError("");

      const path = details?.path ?? "";

      if (path && !path.startsWith("/api/auth/")) {
        setSessionExpired(true);
      }
    });

    return () => setUnauthorizedHandler(null);
  }, []);

  const login = useCallback(async (credentials) => {
    const nextUser = await authApi.login(credentials);
    setUser(nextUser);
    setAuthError("");
    setSessionExpired(false);
    return nextUser;
  }, []);

  const register = useCallback(async (payload) => {
    const nextUser = await authApi.register(payload);
    setUser(nextUser);
    setAuthError("");
    setSessionExpired(false);
    return nextUser;
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    setUser(null);
    setAuthError("");
    setSessionExpired(false);
  }, []);

  const clearSessionExpired = useCallback(() => {
    setSessionExpired(false);
  }, []);

  const updateUserSettings = useCallback((settings) => {
    setUser((prev) => (prev ? { ...prev, settings } : prev));
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      authError,
      sessionExpired,
      refreshAuth,
      login,
      register,
      logout,
      clearSessionExpired,
      updateUserSettings,
    }),
    [
      user,
      loading,
      authError,
      sessionExpired,
      refreshAuth,
      login,
      register,
      logout,
      clearSessionExpired,
      updateUserSettings,
    ],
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
