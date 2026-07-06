import { createContext, useContext, useEffect, useState, useCallback } from "react";
import api from "../lib/api.js";

const AuthContext = createContext(null);

// landing route per role
export const HOME_BY_ROLE = {
  university: "/university",
  college: "/college",
  hod: "/hod",
  faculty: "/faculty",
  student: "/student",
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("campusos_user");
    return raw ? JSON.parse(raw) : null;
  });
  const [loading, setLoading] = useState(false);

  const logout = useCallback(() => {
    localStorage.removeItem("campusos_token");
    localStorage.removeItem("campusos_user");
    setUser(null);
  }, []);

  useEffect(() => {
    const handler = () => logout();
    window.addEventListener("campusos:unauthorized", handler);
    return () => window.removeEventListener("campusos:unauthorized", handler);
  }, [logout]);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem("campusos_token", data.token);
      localStorage.setItem("campusos_user", JSON.stringify(data.user));
      setUser(data.user);
      return data.user;
    } finally {
      setLoading(false);
    }
  }, []);

  // merge partial updates into the current user (e.g. after editing profile)
  const updateUser = useCallback((patch) => {
    setUser((u) => {
      const next = { ...u, ...patch };
      localStorage.setItem("campusos_user", JSON.stringify(next));
      return next;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
