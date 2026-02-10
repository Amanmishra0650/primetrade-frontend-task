import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "./api.js";
import { clearToken, getToken, setToken } from "./token.js";

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(getToken());
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function fetchMe() {
    if (!getToken()) return null;
    const res = await api.get("/me");
    return res.data.user;
  }

  useEffect(() => {
    (async () => {
      try {
        const me = await fetchMe();
        setUser(me);
      } catch (e) {
        clearToken();
        setTokenState(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function login(email, password) {
    const res = await api.post("/auth/login", { email, password });
    setToken(res.data.token);
    setTokenState(res.data.token);
    setUser(res.data.user);
  }

  async function signup(name, email, password) {
    const res = await api.post("/auth/signup", { name, email, password });
    setToken(res.data.token);
    setTokenState(res.data.token);
    setUser(res.data.user);
  }

  function logout() {
    clearToken();
    setTokenState(null);
    setUser(null);
  }

  const value = useMemo(() => ({ token, user, setUser, loading, login, signup, logout }), [token, user, loading]);

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  return useContext(AuthCtx);
}
