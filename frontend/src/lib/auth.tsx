import { createContext, useContext, useState, type ReactNode } from "react";
import { useLocation } from "wouter";

interface AuthContextValue {
  token: string | null;
  username: string | null;
  isAuthenticated: boolean;
  login: (token: string, username: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("profilio_token") || localStorage.getItem("token")
  );
  const [username, setUsername] = useState<string | null>(() =>
    localStorage.getItem("profilio_username") || localStorage.getItem("username")
  );
  const [, setLocation] = useLocation();

  const login = (newToken: string, newUsername: string) => {
    localStorage.setItem("profilio_token", newToken);
    localStorage.setItem("profilio_username", newUsername);
    setToken(newToken);
    setUsername(newUsername);
  };

  const logout = () => {
    localStorage.removeItem("profilio_token");
    localStorage.removeItem("profilio_username");
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    setToken(null);
    setUsername(null);
    setLocation("/");
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        username,
        isAuthenticated: Boolean(token && username),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
