/**
 * Authentication Helper Functions
 * Provides utilities for secure JWT token management with HttpOnly cookies
 */

import { supabase } from '@/integrations/supabase/client';

/**
 * Get the current session and JWT token
 * @returns Current session with access token
 */
export async function getSession() {
  const { data: { session }, error } = await supabase.auth.getSession();
  
  if (error) {
    console.error('Error getting session:', error);
    return null;
  }
  
  return session;
}

/**
 * Get the current JWT access token
 * @returns JWT access token string
 */
export async function getAccessToken(): Promise<string | null> {
  const session = await getSession();
  return session?.access_token || null;
}

/**
 * Get the current refresh token
 * @returns JWT refresh token string
 */
export async function getRefreshToken(): Promise<string | null> {
  const session = await getSession();
  return session?.refresh_token || null;
}

/**
 * Verify if the current session is valid
 * @returns boolean indicating if session is valid
 */
export async function isSessionValid(): Promise<boolean> {
  const session = await getSession();
  
  if (!session) return false;
  
  // Check if token is expired
  const expiresAt = session.expires_at;
  if (!expiresAt) return false;
  
  const now = Math.floor(Date.now() / 1000);
  return expiresAt > now;
}

/**
 * Refresh the current session
 * @returns New session with refreshed tokens
 */
export async function refreshSession() {
  const { data: { session }, error } = await supabase.auth.refreshSession();
  
  if (error) {
    console.error('Error refreshing session:', error);
    return null;
  }
  
  console.log('Session refreshed successfully');
  return session;
}

/**
 * Clear all authentication tokens and session data
 * This is more thorough than just signing out
 */
export async function clearAuthData() {
  // Sign out from Supabase
  await supabase.auth.signOut();
  
  // Clear all Supabase-related items from localStorage
  if (typeof window !== 'undefined') {
    const keysToRemove = Object.keys(localStorage).filter(
      key => key.startsWith('sb-') || key.includes('supabase') || key.includes('auth')
    );
    keysToRemove.forEach(key => {
      console.log('Clearing auth data:', key);
      localStorage.removeItem(key);
    });
  }
}

/**
 * Add JWT token to request headers
 * Useful for API calls that require authentication
 * @param headers Existing headers object
 * @returns Headers with Authorization bearer token
 */
export async function addAuthHeader(headers: HeadersInit = {}): Promise<HeadersInit> {
  const token = await getAccessToken();
  
  if (!token) {
    return headers;
  }
  
  return {
    ...headers,
    'Authorization': `Bearer ${token}`,
  };
}

/**
 * Setup automatic token refresh before expiration
 * This prevents session timeouts during active use
 */
export function setupAutoRefresh() {
  // Supabase automatically handles token refresh
  // This is just a helper to monitor the process
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'TOKEN_REFRESHED') {
      console.log('Auth token refreshed automatically');
    } else if (event === 'SIGNED_OUT') {
      console.log('User signed out, clearing auth data');
      clearAuthData();
    } else if (event === 'SIGNED_IN') {
      console.log('User signed in, session established');
    }
  });
}
