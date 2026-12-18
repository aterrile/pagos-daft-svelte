<script lang="ts">
import { supabase } from '#lib/supabaseClient';
import { invalidateAll } from '$app/navigation';
import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();

  let cliente = $state('');
  let fecha = $state('');
  let monto = $state(0);

  let oleadas = $derived(data.oleadas);

  async function agregarOleada() {
    if (!cliente || !fecha || monto <= 0) return;

    const { error } = await supabase
      .from('oleadas')
      .insert({ cliente, fecha, monto, estado: 'pendiente' });

    if (error) {
      console.error('Error al insertar:', error.message);
      return;
    }

    cliente = '';
    fecha = '';
    monto = 0;
    await invalidateAll();
  }

  async function toggleEstado(oleada: { id: number; estado: string }) {
    const nuevoEstado = oleada.estado === 'pendiente' ? 'pagado' : 'pendiente';
    const { error } = await supabase
      .from('oleadas')
      .update({ estado: nuevoEstado })
      .eq('id', oleada.id);

    if (error) {
      console.error('Error al actualizar:', error.message);
      return;
    }

    await invalidateAll();
  }

  let totalPendiente = $derived(
    oleadas.filter((o: { estado: string }) => o.estado === 'pendiente')
      .reduce((sum: number, o: { monto: number }) => sum + o.monto, 0)
  );
</script>

<h1>Control de Oleadas</h1>

<form onsubmit={(e) => { e.preventDefault(); agregarOleada(); }}>
  <input type="text" placeholder="Cliente" bind:value={cliente} />
  <input type="date" bind:value={fecha} />
  <input type="number" placeholder="Monto" bind:value={monto} min="0" />
  <button type="submit">Agregar</button>
</form>

<p><strong>Total pendiente:</strong> ${totalPendiente.toLocaleString('es-CL')}</p>

<table>
  <thead>
    <tr>
      <th>ID</th>
      <th>Cliente</th>
      <th>Fecha</th>
      <th>Monto</th>
      <th>Estado</th>
      <th>Acción</th>
    </tr>
  </thead>
  <tbody>
    {#each oleadas as oleada (oleada.id)}
      <tr>
        <td>{oleada.id}</td>
        <td>{oleada.cliente}</td>
        <td>{oleada.fecha}</td>
        <td>${oleada.monto.toLocaleString('es-CL')}</td>
        <td>{oleada.estado}</td>
        <td>
          <button onclick={() => toggleEstado(oleada)}>
            {oleada.estado === 'pendiente' ? 'Marcar pagado' : 'Marcar pendiente'}
          </button>
        </td>
      </tr>
    {/each}
  </tbody>
</table>

<style>
  form {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
    margin: 1rem 0;
  }
  input, button {
    padding: 0.4rem 0.6rem;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 1rem;
  }
  th, td {
    border: 1px solid #ccc;
    padding: 0.5rem;
    text-align: left;
  }
  th {
    background: #f5f5f5;
  }
</style>