import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();
const API_BASE = '/api';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Admin credentials (for backward compatibility)
  const ADMIN_EMAIL = 'admin@portfolio.com';
  const ADMIN_PASSWORD = 'admin123';

  // Check if user is logged in on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        // Optionally verify user still exists in backend
        if (parsedUser.id && parsedUser.id !== 'admin_001') {
          verifyUser(parsedUser.id).catch(() => {
            // If verification fails, clear user
            setUser(null);
            localStorage.removeItem('user');
          });
        }
      } catch (error) {
        console.error('Error parsing user data:', error);
        localStorage.removeItem('user');
      }
    }
    setIsLoading(false);
  }, []);

  const verifyUser = async (userId) => {
    try {
      const response = await axios.get(`${API_BASE}/auth/profile/${userId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  };

  const login = async (email, password) => {
    // Check if admin credentials (for backward compatibility)
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      const adminData = {
        id: 'admin_001',
        email: ADMIN_EMAIL,
        name: 'Admin',
        role: 'admin',
        profilePic: null
      };
      setUser(adminData);
      localStorage.setItem('user', JSON.stringify(adminData));
      return true; // Return true if admin
    }

    // Regular user login - call backend API
    try {
      const response = await axios.post(`${API_BASE}/auth/login`, {
        email,
        password
      });

      const userData = {
        id: response.data.id,
        email: response.data.email,
        name: response.data.name,
        role: response.data.role || 'user',
        profilePic: response.data.profilePic || null
      };

      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      return false; // Return false if regular user
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const register = async (name, email, password) => {
    try {
      const response = await axios.post(`${API_BASE}/auth/register`, {
        name,
        email,
        password
      });

      const userData = {
        id: response.data.id,
        email: response.data.email,
        name: response.data.name,
        role: response.data.role || 'user',
        profilePic: response.data.profilePic || null
      };

      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      return userData;
    } catch (error) {
      console.error('Register error:', error);
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  // Helper function to set user directly (for updates)
  const setUserDirect = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const isAuthenticated = !!user;
  const isAdmin = user?.email === ADMIN_EMAIL || user?.role === 'admin';

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      register,
      logout, 
      isAuthenticated, 
      isLoading, 
      isAdmin, 
      setUser: setUserDirect 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

