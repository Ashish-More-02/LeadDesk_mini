import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./authContext";
import * as api from "../../../lib/api";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // starts true so RequireAuth shows a loader instead of flashing the login
  // page while we check a stored token
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    // Stateless tokens can't be revoked server-side, so logging out is simply
    // deleting the token — there's no endpoint to call.
    api.clearToken();
    setUser(null);
  }, []);

  // If a protected call 401s mid-session (expired token), drop the session so
  // the route guard bounces to the login page instead of showing a broken table.
  useEffect(() => {
    api.setUnauthorizedHandler(logout);
    return () => api.setUnauthorizedHandler(null);
  }, [logout]);

  // On load, confirm a stored token is still valid before trusting it.
  useEffect(() => {
    let cancelled = false;

    async function checkSession() {
      if (!api.getToken()) {
        setLoading(false);
        return;
      }

      const result = await api.getMe();
      if (cancelled) return;

      if (result.ok) {
        setUser(result.data.user);
      } else {
        // 401 already cleared the token via the handler above; this covers
        // the server being unreachable too
        api.clearToken();
        setUser(null);
      }

      setLoading(false);
    }

    checkSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const result = await api.login(email, password);

    if (!result.ok) {
      return { ok: false, error: result.error };
    }

    api.setToken(result.data.token);
    setUser(result.data.user);
    return { ok: true };
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, logout }),
    [user, loading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
