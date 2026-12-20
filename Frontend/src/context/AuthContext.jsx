
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import { apiRequest } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const [token, setToken] = useState(
    () => sessionStorage.getItem("resumeiq_token")
  );

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function restoreSession() {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const userData = await apiRequest("/api/me", {
          token
        });

        setUser(userData);
      } catch {
        sessionStorage.removeItem("resumeiq_token");
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    restoreSession();
  }, [token]);

  async function login(email, password) {
    const data = await apiRequest("/api/login", {
      method: "POST",
      body: {
        email,
        password
      }
    });

    sessionStorage.setItem(
      "resumeiq_token",
      data.access_token
    );

    setToken(data.access_token);

    try {
      const userData = await apiRequest("/api/me", {
        token: data.access_token
      });

      setUser(userData);
      return userData;
    } catch (error) {
      sessionStorage.removeItem("resumeiq_token");
      setToken(null);
      setUser(null);
      throw error;
    }
  }

  async function register(name, email, password) {
    await apiRequest("/api/register", {
      method: "POST",
      body: {
        name,
        email,
        password
      }
    });

    return login(email, password);
  }

  function logout() {
    sessionStorage.removeItem("resumeiq_token");
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider."
    );
  }

  return context;
}
