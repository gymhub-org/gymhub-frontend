import { queryClient } from "../services/queryClient";
import React, { createContext, useContext, useEffect, useState } from "react";
import { AuthResponse, User, authService } from "../services/auth";
import { setToken } from "../services/tokenStore";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (token: string, user: User) => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authService
      .refreshSession()
      .then(({ access_token, user: userData }: AuthResponse) => {
        setToken(access_token);
        setUser(userData);
      })
      .catch(() => {
        // No active session — stay logged out
      })
      .finally(() => setLoading(false));
  }, []);

  const login = (token: string, userData: User) => {
    // Cached server data belongs to the previous session's user.
    queryClient.clear();
    setToken(token);
    setUser(userData);
  };

  const logout = async () => {
    // Logging out must always succeed locally, even if the server is unreachable.
    await authService.serverLogout().catch(() => {});
    setToken(null);
    queryClient.clear();
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const userData = await authService.getCurrentUser();
      setUser(userData);
    } catch (error) {
      console.error("Failed to refresh user:", error);
      await logout();
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
