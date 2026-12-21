import { Resend } from 'resend';
import { PUBLIC_SUPABASE_URL } from '$app/env/public';
import {
  CRON_SECRET,
  RESEND_API_KEY,
  RECORDATORIO_EMAIL,
  SUPABASE_SERVICE_ROLE_KEY
} from '$app/env/private';
import { createClient } from '@supabase/supabase-js';

export const GET = async ({ request }) => {
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${CRON_SECRET}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  const supabase = createClient(PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
  const resend = new Resend(RESEND_API_KEY);
  const destino = RECORDATORIO_EMAIL;

  const hoy = new Date();
  const resultados: string[] = [];

  // Recordatorio 1: terminado hace >= 3 días sin facturar
  const hace3 = new Date(hoy);
  hace3.setDate(hace3.getDate() - 3);

  const { data: terminados, error: errTerm } = await supabase
    .from('trabajos')
    .select('*, clientes(nombre)')
    .eq('estado', 'terminado')
    .is('recordatorio_enviado', null)
    .lte('fecha_transicion', hace3.toISOString());

  if (errTerm) {
    console.error('Error consultando terminados:', errTerm.message);
  }

  for (const t of terminados ?? []) {
    const { error } = await resend.emails.send({
      from: 'Pagos Daft <onboarding@resend.dev>',
      to: destino,
      subject: `Recordatorio: trabajo terminado sin facturar — ${t.clientes?.nombre}`,
      html: `
        <p>El trabajo <strong>${t.concepto}</strong> del cliente <strong>${t.clientes?.nombre}</strong> está terminado desde hace 3 días y aún no ha sido facturado.</p>
        <p>Monto: $${t.monto.toLocaleString('es-CL')}</p>
      `
    });

    if (!error) {
      await supabase.from('trabajos').update({ recordatorio_enviado: 'terminado' }).eq('id', t.id);
      resultados.push(`Recordatorio terminado enviado: trabajo ${t.id}`);
    }
  }

  // Recordatorio 2: facturado hace >= 10 días sin pagar
  const hace10 = new Date(hoy);
  hace10.setDate(hace10.getDate() - 10);

  const { data: facturados, error: errFact } = await supabase
    .from('trabajos')
    .select('*, clientes(nombre)')
    .eq('estado', 'facturado')
    .is('recordatorio_enviado', null)
    .lte('fecha_transicion', hace10.toISOString());

  if (errFact) {
    console.error('Error consultando facturados:', errFact.message);
  }

  for (const t of facturados ?? []) {
    const { error } = await resend.emails.send({
      from: 'Pagos Daft <onboarding@resend.dev>',
      to: destino,
      subject: `Recordatorio: trabajo facturado sin pagar — ${t.clientes?.nombre}`,
      html: `
        <p>El trabajo <strong>${t.concepto}</strong> del cliente <strong>${t.clientes?.nombre}</strong> fue facturado hace 10 días y aún no ha sido pagado.</p>
        <p>Monto: $${t.monto.toLocaleString('es-CL')}</p>
      `
    });

    if (!error) {
      await supabase.from('trabajos').update({ recordatorio_enviado: 'facturado' }).eq('id', t.id);
      resultados.push(`Recordatorio facturado enviado: trabajo ${t.id}`);
    }
  }

  return new Response(JSON.stringify({ ok: true, resultados }), {
    headers: { 'content-type': 'application/json' }
  });
};