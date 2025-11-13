import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { getSupabaseClient } from '../services/supabaseClient';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';

interface AuthContextType {
  session: Session | null;
  userRole: 'student' | 'admin' | 'guest' | null;
  loading: boolean;
  user: User | null; // Add user to AuthContextType
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthContextProviderProps {
  children: ReactNode;
}

export const AuthContextProvider: React.FC<AuthContextProviderProps> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [userRole, setUserRole] = useState<'student' | 'admin' | 'guest' | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = getSupabaseClient();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    if (!supabase) {
      console.error("Supabase client not initialized in AuthContext.");
      setLoading(false);
      return;
    }

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
      if (currentSession?.user) {
        setUser(currentSession.user);
        // @ts-ignore
        const role = currentSession.user?.user_metadata?.role || currentSession.user?.role;
        setUserRole(role === 'admin' ? 'admin' : (role === 'student' ? 'student' : 'guest'));
      } else {
        setUser(null);
        setUserRole('guest');
      }
      setLoading(false);
    });

    // Initial session check
    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      setSession(initialSession);
      if (initialSession?.user) {
        setUser(initialSession.user);
        // @ts-ignore
        const role = initialSession.user?.user_metadata?.role || initialSession.user?.role;
        setUserRole(role === 'admin' ? 'admin' : (role === 'student' ? 'student' : 'guest'));
      } else {
        setUser(null);
        setUserRole('guest');
      }
      setLoading(false);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [supabase]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={styles.loadingText}>Loading authentication...</Text>
      </View>
    );
  }

  return (
    <AuthContext.Provider value={{ session, userRole, loading, user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthContextProvider');
  }
  return context;
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
});
