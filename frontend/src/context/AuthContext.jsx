import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // read saved login once, so a page refresh does not log the user out
  const [auth, setAuth] = useState(
    () => JSON.parse(localStorage.getItem('auth')) || { user: null, token: null, role: null }
  );

  const login = (user, token) => {
    const data = { user, token, role: user.role };
    localStorage.setItem('auth', JSON.stringify(data));
    setAuth(data);
  };

  const logout = () => {
    localStorage.removeItem('auth');
    setAuth({ user: null, token: null, role: null });
  };

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
