import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { getMockUuidForEmail } from './mockAuthHelper';

export async function createClient() {
  const cookieStore = await cookies();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dummy.supabase.co';
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'dummy-anon-key';

  const client = createServerClient(
    supabaseUrl,
    supabaseKey,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // The `setAll` method was called from a Server Component.
          }
        },
      },
    }
  );

  // If running in offline/mock mode, override auth.getUser and exchangeCodeForSession to use the mock session cookie
  if (supabaseUrl === 'https://dummy.supabase.co') {
    client.auth.getUser = (async () => {
      const mockSession = cookieStore.get('vibe-audit-mock-session');
      if (mockSession?.value) {
        return { data: { user: { id: getMockUuidForEmail(mockSession.value), email: mockSession.value } }, error: null };
      }
      return { data: { user: null }, error: null };
    }) as any;

    client.auth.exchangeCodeForSession = (async (code: string) => {
      const email = 'google-developer@example.com';
      cookieStore.set('vibe-audit-mock-session', email, { path: '/', maxAge: 86400 });
      return { data: { session: { user: { id: getMockUuidForEmail(email), email } } }, error: null };
    }) as any;
  }

  return client;
}

// Admin client to bypass RLS policies if necessary on the backend/worker
export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dummy.supabase.co';
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'dummy-service-role-key';

  const client = createSupabaseClient(supabaseUrl, serviceRoleKey);

  if (supabaseUrl === 'https://dummy.supabase.co') {
    client.auth.getUser = (async (token?: string) => {
      // Return mock user in admin client as well if needed
      return { data: { user: { id: '00000000-0000-0000-0000-000000000000', email: 'developer@example.com' } }, error: null };
    }) as any;
  }

  return client;
}
