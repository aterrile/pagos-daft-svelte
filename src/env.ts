import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
  PUBLIC_SUPABASE_URL: {
    public: true
  },
  PUBLIC_SUPABASE_PUBLISHABLE_KEY: {
    public: true
  },
  CRON_SECRET: { public: false },
  RESEND_API_KEY: { public: false },
  RECORDATORIO_EMAIL: { public: false },
  SUPABASE_SERVICE_ROLE_KEY: { public: false }
});