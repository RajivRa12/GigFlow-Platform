import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { setupAutoRefresh, clearAuthData } from '@/lib/auth-helpers';
import type { User as SupabaseUser, Session } from '@supabase/supabase-js';

export interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  loginAsGuest: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Setup automatic token refresh monitoring
    setupAutoRefresh();
    
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setIsLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event);
        setSession(session);
        if (session?.user) {
          await fetchProfile(session.user.id);
        } else {
          setUser(null);
          setIsLoading(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) throw error;

      setUser({
        id: data.user_id,
        name: data.name,
        email: data.email,
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw new Error(error.message);
  };

  const register = async (name: string, email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name },
        emailRedirectTo: window.location.origin,
      },
    });
    
    if (error) throw new Error(error.message);
    
    // Check if email confirmation is required
    // If Supabase requires email confirmation (default setting), data.session will be null
    // Users must confirm their email before they can log in
    if (data?.user && !data.session) {
      throw new Error('Please check your email to confirm your account before logging in.');
    }
  };

  const loginAsGuest = async () => {
    // Create a unique guest account
    const timestamp = Date.now();
    const guestEmail = `guest_${timestamp}@gigflow.demo`;
    const guestPassword = `GuestPass${timestamp}!Secure`;
    
    console.log('Attempting guest login with email:', guestEmail);
    
    try {
      // First, try to sign up the guest user
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: guestEmail,
        password: guestPassword,
        options: {
          data: { name: 'Guest User' },
          emailRedirectTo: window.location.origin,
        },
      });
      
      if (signUpError) {
        console.error('Guest signup error:', signUpError);
        throw new Error(signUpError.message);
      }
      
      console.log('Guest signup response:', { 
        userId: signUpData?.user?.id, 
        hasSession: !!signUpData?.session,
        userConfirmedAt: signUpData?.user?.confirmed_at 
      });
      
      // If we got a session immediately, we're done
      if (signUpData?.session) {
        console.log('Guest login successful with immediate session');
        return;
      }
      
      // If no session but user exists, try signing in directly
      // This works if email confirmation is disabled in Supabase
      if (signUpData?.user) {
        console.log('No immediate session, attempting direct sign-in...');
        
        // Wait a moment for the user to be fully created in the database
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
          email: guestEmail,
          password: guestPassword,
        });
        
        if (signInError) {
          console.error('Guest sign-in error:', signInError);
          
          // Provide a helpful error message
          if (signInError.message.includes('Email not confirmed')) {
            throw new Error(
              'Guest mode requires email confirmation to be disabled in Supabase. ' +
              'Please go to Supabase Dashboard → Authentication → Settings → ' +
              'Email Auth → Disable "Confirm email"'
            );
          }
          
          throw new Error('Failed to sign in as guest: ' + signInError.message);
        }
        
        console.log('Guest sign-in successful:', { 
          userId: signInData?.user?.id, 
          hasSession: !!signInData?.session 
        });
      }
    } catch (error) {
      console.error('Guest login failed:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      console.log('Logging out user...');
      
      // Use the comprehensive clearAuthData helper
      await clearAuthData();
      
      // Clear local state
      setUser(null);
      setSession(null);
      
      console.log('Logout successful');
    } catch (error) {
      console.error('Error during logout:', error);
      // Even if there's an error, clear local state
      setUser(null);
      setSession(null);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ user, session, isLoading, login, register, loginAsGuest, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
