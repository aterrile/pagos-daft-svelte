import { fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';

const ESTADOS = ['en_proceso', 'terminado', 'facturado', 'pagado', 'finalizado'] as const;

export const load: PageServerLoad = async ({ locals: { supabase }, url }) => {
  const filtroCliente = url.searchParams.get('cliente') ?? '';
  const filtroEstado = url.searchParams.get('estado') ?? '';

  let query = supabase
    .from('trabajos')
    .select('*, clientes(nombre)')
    .order('created_at', { ascending: false });

  if (filtroCliente) query = query.eq('cliente_id', Number(filtroCliente));
  if (filtroEstado) query = query.eq('estado', filtroEstado);

  const { data: trabajos, error } = await query;

  const { data: clientes } = await supabase
    .from('clientes')
    .select('id, nombre')
    .order('nombre');

  if (error) {
    console.error('Error loading trabajos:', error.message);
    return { trabajos: [], clientes: clientes ?? [], filtroCliente, filtroEstado, error: error.message };
  }

  return {
    trabajos: trabajos ?? [],
    clientes: clientes ?? [],
    filtroCliente,
    filtroEstado,
    error: null
  };
};

export const actions: Actions = {
  crear: async ({ request, locals: { supabase } }) => {
    const fd = await request.formData();
    const cliente_id = Number(fd.get('cliente_id'));
    const concepto = (fd.get('concepto') as string)?.trim();
    const monto = Number(fd.get('monto'));

    if (!cliente_id || !concepto || !monto || monto <= 0) {
      return fail(400, { error: 'Datos inválidos' });
    }

    const { error } = await supabase
      .from('trabajos')
      .insert({ cliente_id, concepto, monto, estado: 'en_proceso' });

    if (error) {
      console.error('Error al crear trabajo:', error.message);
      return fail(500, { error: error.message });
    }

    return { success: true };
  },

  editar: async ({ request, locals: { supabase } }) => {
    const fd = await request.formData();
    const id = Number(fd.get('id'));
    const cliente_id = Number(fd.get('cliente_id'));
    const concepto = (fd.get('concepto') as string)?.trim();
    const monto = Number(fd.get('monto'));

    if (!id || !cliente_id || !concepto || !monto || monto <= 0) {
      return fail(400, { error: 'Datos inválidos' });
    }

    const { error } = await supabase
      .from('trabajos')
      .update({ cliente_id, concepto, monto, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      console.error('Error al editar trabajo:', error.message);
      return fail(500, { error: error.message });
    }

    return { success: true };
  },

  cambiarEstado: async ({ request, locals: { supabase } }) => {
    const fd = await request.formData();
    const id = Number(fd.get('id'));
    let estado = fd.get('estado') as string;

    if (!id || !ESTADOS.includes(estado as typeof ESTADOS[number])) {
      return fail(400, { error: 'Estado inválido' });
    }

    // Transición automática: pagado → finalizado
    if (estado === 'pagado') {
      estado = 'finalizado';
    }

    const { error } = await supabase
      .from('trabajos')
      .update({ estado, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      console.error('Error al cambiar estado:', error.message);
      return fail(500, { error: error.message });
    }

    return { success: true };
  }
};