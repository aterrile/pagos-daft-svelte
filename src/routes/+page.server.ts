import { redirect, fail } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';

function getMesesMoviles() {
  const hoy = new Date();
  const meses = [];
  for (let i = -4; i <= 1; i++) {
    const d = new Date(hoy.getFullYear(), hoy.getMonth() + i, 1);
    meses.push({ anio: d.getFullYear(), mes: d.getMonth() + 1 });
  }
  return meses;
}

export const load: PageServerLoad = async ({ locals: { supabase } }) => {
  const meses = getMesesMoviles();

  const { data: clientes, error: errClientes } = await supabase
    .from('clientes')
    .select('id, nombre, fecha_inicio, paga_mensualidad')
    .eq('paga_mensualidad', true)
    .order('nombre');

  if (errClientes) {
    console.error('Error loading clientes:', errClientes.message);
    return { clientes: [], meses, facturacion: [], error: errClientes.message };
  }

  const { data: facturacion, error: errFact } = await supabase
    .from('facturacion_mensual')
    .select('cliente_id, anio, mes, facturado, pagado');

  if (errFact) {
    console.error('Error loading facturacion:', errFact.message);
    return { clientes: clientes ?? [], meses, facturacion: [], error: errFact.message };
  }

  return { clientes: clientes ?? [], meses, facturacion: facturacion ?? [], error: null };
};

export const actions: Actions = {
  toggle: async ({ request, locals: { supabase } }) => {
    const formData = await request.formData();
    const cliente_id = Number(formData.get('cliente_id'));
    const anio = Number(formData.get('anio'));
    const mes = Number(formData.get('mes'));
    const campo = formData.get('campo') as 'facturado' | 'pagado';
    const valor = formData.get('valor') === 'true';

    if (!cliente_id || !anio || !mes || !['facturado', 'pagado'].includes(campo)) {
      return fail(400, { error: 'Datos inválidos' });
    }

    // Upsert: si no existe el registro, lo crea; si existe, actualiza solo el campo
    const { error } = await supabase
      .from('facturacion_mensual')
      .upsert(
        { cliente_id, anio, mes, [campo]: valor },
        { onConflict: 'cliente_id,anio,mes' }
      );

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