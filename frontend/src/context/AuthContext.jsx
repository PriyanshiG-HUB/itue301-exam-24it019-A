import { createContext, useContext, useMemo, useState } from "react";
import api from "../api";

const AuthContext = createContext(null);

function restoreAuth() {
  try {
    const customer = JSON.parse(localStorage.getItem("swiftparcel_customer"));
    const token = localStorage.getItem("swiftparcel_token");
    const encodedPayload = token?.split(".")[1]?.replace(/-/g, "+").replace(/_/g, "/");
    const payload = encodedPayload ? JSON.parse(atob(encodedPayload)) : null;
    if (customer && token && payload?.exp * 1000 > Date.now()) {
      return { customer, token, role: customer.role };
    }
  } catch {
    // Invalid saved state is discarded below.
  }
  localStorage.removeItem("swiftparcel_token");
  localStorage.removeItem("swiftparcel_customer");
  return { customer: null, token: null, role: null };
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(restoreAuth);

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    const nextAuth = { customer: data.customer, token: data.token, role: data.customer.role };
    localStorage.setItem("swiftparcel_token", nextAuth.token);
    localStorage.setItem("swiftparcel_customer", JSON.stringify(nextAuth.customer));
    setAuth(nextAuth);
    return nextAuth.customer;
  };

  const logout = () => {
    localStorage.removeItem("swiftparcel_token");
    localStorage.removeItem("swiftparcel_customer");
    setAuth({ customer: null, token: null, role: null });
  };

  const value = useMemo(() => ({ ...auth, login, logout }), [auth]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
