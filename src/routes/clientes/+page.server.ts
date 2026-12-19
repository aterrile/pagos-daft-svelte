import { fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async ({ locals: { supabase } }) => {
  const { data: clientes, error } = await supabase
    .from('clientes')
    .select('*')
    .order('nombre');

  if (error) {
    console.error('Error loading clientes:', error.message);
    return { clientes: [], error: error.message };
  }

  return { clientes: clientes ?? [], error: null };
};

export const actions: Actions = {
  crear: async ({ request, locals: { supabase } }) => {
    const formData = await request.formData();
    const nombre = formData.get('nombre') as string;
    const fecha_inicio = formData.get('fecha_inicio') as string;
    const paga_mensualidad = formData.get('paga_mensualidad') === 'on';

    if (!nombre?.trim() || !fecha_inicio) {
      return fail(400, { error: 'Nombre y fecha de inicio son obligatorios' });
    }

    const { error } = await supabase
      .from('clientes')
      .insert({ nombre: nombre.trim(), fecha_inicio, paga_mensualidad });

    if (error) {
      console.error('Error al crear cliente:', error.message);
      return fail(500, { error: error.message });
    }

    return { success: true };
  },

  editar: async ({ request, locals: { supabase } }) => {
    const formData = await request.formData();
    const id = Number(formData.get('id'));
    const nombre = formData.get('nombre') as string;
    const fecha_inicio = formData.get('fecha_inicio') as string;
    const paga_mensualidad = formData.get('paga_mensualidad') === 'on';

    if (!id || !nombre?.trim() || !fecha_inicio) {
      return fail(400, { error: 'Datos inválidos' });
    }

    const { error } = await supabase
      .from('clientes')
      .update({ nombre: nombre.trim(), fecha_inicio, paga_mensualidad })
      .eq('id', id);

    if (error) {
      console.error('Error al editar cliente:', error.message);
      return fail(500, { error: error.message });
    }

    return { success: true };
  },

  eliminar: async ({ request, locals: { supabase } }) => {
    const formData = await request.formData();
    const id = Number(formData.get('id'));

    if (!id) {
      return fail(400, { error: 'ID inválido' });
    }

    const { error } = await supabase.from('clientes').delete().eq('id', id);

    if (error) {
      console.error('Error al eliminar cliente:', error.message);
      return fail(500, { error: error.message });
    }

    return { success: true };
  }
};