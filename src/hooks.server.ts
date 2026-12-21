import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY } from '$app/env/public';
import { createServerClient } from '@supabase/ssr';
import { redirect, type Handle } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
  event.locals.supabase = createServerClient(
    PUBLIC_SUPABASE_URL,
    PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll: () => event.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value, options }) => {
            event.cookies.set(name, value, { ...options, path: '/' });
          });
        }
      }
    }
  );

  // Verificar usuario (getClaims valida la firma del JWT localmente, más seguro que getSession)
event.locals.safeGetSession = async () => {
    const { data: claimsData, error } = await event.locals.supabase.auth.getClaims();
    if (error || !claimsData?.claims) {
        return { session: null, user: null };
    }
    return { session: claimsData.claims, user: claimsData.claims };
};

  // Proteger rutas privadas: todas las rutas excepto /login
  const isLoginPage = event.url.pathname === '/login';
  const isCronApi = event.url.pathname.startsWith('/api/cron');
  if (!isLoginPage && !isCronApi) {
    const { session } = await event.locals.safeGetSession();
    if (!session) {
      throw redirect(303, '/login');
    }
  }

  return resolve(event, {
    filterSerializedResponseHeaders(name) {
      return name === 'content-range' || name === 'x-supabase-api-version';
    }
  });
};