
import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { AuthContext } from "./authContextValue";
import api from "../services/api";

import type {
  User,
  LoginRequest,
  LoginResponse,
} from "../types";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);

  const [token, setToken] = useState<string | null>(
    localStorage.getItem("authToken")
  );

  const [loading, setLoading] = useState(true);

  // Verify the saved token when the application starts.
  useEffect(() => {
    const verifyUser = async () => {
      const savedToken = localStorage.getItem("authToken");

      if (!savedToken) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get<User>("auth/me/");

        setUser(response.data);
        setToken(savedToken);
      } catch {
        localStorage.removeItem("authToken");
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifyUser();
  }, []);

  // Authenticate the user.
  const login = async (credentials: LoginRequest) => {
    const response = await api.post<LoginResponse>(
      "auth/login/",
      credentials
    );

    const {
      token: newToken,
      user: loggedInUser,
    } = response.data;

    localStorage.setItem("authToken", newToken);

    setToken(newToken);
    setUser(loggedInUser);
  };

  // Log out and invalidate the backend token.
  const logout = async () => {
    try {
      await api.post("auth/logout/");
    } finally {
      localStorage.removeItem("authToken");
      setToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
