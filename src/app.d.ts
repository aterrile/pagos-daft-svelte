import type { SupabaseClient } from '@supabase/supabase-js';

declare global {
  namespace App {
    interface Locals {
      supabase: SupabaseClient;
      safeGetSession: () => Promise<{
        session: { claims: Record<string, unknown> } | null;
        user: Record<string, unknown> | null;
      }>;
    }
  }
}

export {};