import { supabase } from '#lib/supabaseClient';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
  const { data, error } = await supabase
    .from('oleadas')
    .select('*')
    .order('id', { ascending: true });

  if (error) {
    console.error('Error loading oleadas:', error.message);
    return { oleadas: [], error: error.message };
  }

  return { oleadas: data ?? [], error: null };
};