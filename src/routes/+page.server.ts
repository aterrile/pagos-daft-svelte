import { redirect, fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async ({ locals: { supabase } }) => {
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

export const actions: Actions = {
  insertar: async ({ request, locals: { supabase } }) => {
    const formData = await request.formData();
    const cliente = formData.get('cliente') as string;
    const fecha = formData.get('fecha') as string;
    const monto = Number(formData.get('monto'));

    if (!cliente || !fecha || monto <= 0) {
      return fail(400, { error: 'Datos inválidos' });
    }

    const { error } = await supabase
      .from('oleadas')
      .insert({ cliente, fecha, monto, estado: 'pendiente' });

    if (error) {
      console.error('Error al insertar:', error.message);
      return fail(500, { error: error.message });
    }

    return { success: true };
  },

  toggleEstado: async ({ request, locals: { supabase } }) => {
    const formData = await request.formData();
    const id = Number(formData.get('id'));
    const nuevoEstado = formData.get('estado') as string;

    const { error } = await supabase
      .from('oleadas')
      .update({ estado: nuevoEstado })
      .eq('id', id);

    if (error) {
      console.error('Error al actualizar:', error.message);
      return fail(500, { error: error.message });
    }

    return { success: true };
  },

  signout: async ({ locals: { supabase } }) => {
    await supabase.auth.signOut();
    throw redirect(303, '/login');
  }
};