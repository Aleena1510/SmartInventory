import { createContext, useContext, useEffect, useState } from 'react';
import { getMeApi, loginApi, logoutApi } from '../api/auth.api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMeApi()
      .then((res) => setUser(res.data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const { data } = await loginApi({ email, password });
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await logoutApi();
    } catch {
      // Clear client state even if cookie was already expired
    }
    setUser(null);
    window.dispatchEvent(new Event('auth:logout'));
  };

  const refreshUser = async () => {
    const { data } = await getMeApi();
    setUser(data);
    return data;
  };

  return (
    <AuthContext.Provider
      value={{ user, setUser, loading, login, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}
