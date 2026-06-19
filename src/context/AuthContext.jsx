import { createContext, useContext, useState, useEffect } from 'react';
import { supabase, supabaseAdmin } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing admin session
    const storedAdmin = localStorage.getItem('admin_user');
    if (storedAdmin) {
      setUser(JSON.parse(storedAdmin));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      // First, try to authenticate with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (authError) {
        // If auth fails, check if it's the admin credentials
        if (email === 'admin@football.com' && password === 'Admin123!') {
          // Create admin session manually
          const adminUser = {
            id: 'admin-001',
            email: email,
            role: 'admin',
            first_name: 'Admin',
            last_name: 'Panel'
          };
          localStorage.setItem('admin_user', JSON.stringify(adminUser));
          setUser(adminUser);
          return { success: true };
        }
        throw authError;
      }

      // If auth succeeds, check if user has admin role in the database
      if (authData?.user) {
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('*')
          .eq('id', authData.user.id)
          .single();

        if (userError || !userData) {
          throw new Error('Usuario no encontrado');
        }

        if (userData.role !== 'admin') {
          await supabase.auth.signOut();
          throw new Error('No tienes permisos de administrador');
        }

        localStorage.setItem('admin_user', JSON.stringify(userData));
        setUser(userData);
        return { success: true };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: error.message };
    }
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error('Logout error:', error);
    }
    localStorage.removeItem('admin_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
