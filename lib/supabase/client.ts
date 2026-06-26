import { createBrowserClient } from '@supabase/ssr';
import { getMockUuidForEmail } from './mockAuthHelper';

export const createClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dummy.supabase.co';
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'dummy-anon-key';

  const client = createBrowserClient(supabaseUrl, supabaseKey);

  // If the browser client is running offline/mock mode (no real Supabase URL), intercept auth calls
  if (supabaseUrl === 'https://dummy.supabase.co') {
    client.auth = {
      signUp: async ({ email }: { email: string }) => {
        // Set session cookie for middleware/server components to read
        document.cookie = `vibe-audit-mock-session=${email}; path=/; max-age=86400`;
        localStorage.setItem('vibe-audit-mock-user', email);
        return { data: { user: { id: getMockUuidForEmail(email), email } }, error: null };
      },
      signInWithPassword: async ({ email }: { email: string }) => {
        document.cookie = `vibe-audit-mock-session=${email}; path=/; max-age=86400`;
        localStorage.setItem('vibe-audit-mock-user', email);
        return { data: { user: { id: getMockUuidForEmail(email), email } }, error: null };
      },
      signInWithOAuth: async ({ provider, options }: { provider: string; options?: any }) => {
        const redirectTo = options?.redirectTo || `${window.location.origin}/auth/callback`;
        const redirectUrl = new URL(`${window.location.origin}/auth/mock-google-signin`);
        redirectUrl.searchParams.set('redirectTo', redirectTo);
        window.location.href = redirectUrl.toString();
        return { data: { provider, url: redirectUrl.toString() }, error: null };
      },
      getUser: async () => {
        const email = localStorage.getItem('vibe-audit-mock-user');
        if (email) {
          return { data: { user: { id: getMockUuidForEmail(email), email } }, error: null };
        }
        return { data: { user: null }, error: null };
      },
      signOut: async () => {
        document.cookie = 'vibe-audit-mock-session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
        localStorage.removeItem('vibe-audit-mock-user');
        return { error: null };
      }
    } as any;
  }

  return client;
};
