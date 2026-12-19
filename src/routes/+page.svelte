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

<div class="container py-4">
  <h1 class="mb-4">Control de Oleadas</h1>

  <div class="card mb-4">
    <div class="card-body">
      <h5 class="card-title">Agregar oleada</h5>
      <form onsubmit={(e) => { e.preventDefault(); agregarOleada(); }} class="row g-3">
        <div class="col-md-4">
          <input type="text" class="form-control" placeholder="Cliente" bind:value={cliente} />
        </div>
        <div class="col-md-3">
          <input type="date" class="form-control" bind:value={fecha} />
        </div>
        <div class="col-md-3">
          <input type="number" class="form-control" placeholder="Monto" bind:value={monto} min="0" />
        </div>
        <div class="col-md-2">
          <button type="submit" class="btn btn-primary w-100">Agregar</button>
        </div>
      </form>
    </div>
  </div>

  <div class="alert alert-info">
    <strong>Total pendiente:</strong> ${totalPendiente.toLocaleString('es-CL')}
  </div>

  <div class="table-responsive">
    <table class="table table-striped table-hover align-middle">
      <thead class="table-dark">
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
            <td>
              <span class="badge {oleada.estado === 'pendiente' ? 'bg-warning text-dark' : 'bg-success'}">
                {oleada.estado}
              </span>
            </td>
            <td>
              <button
                class="btn btn-sm {oleada.estado === 'pendiente' ? 'btn-outline-success' : 'btn-outline-secondary'}"
                onclick={() => toggleEstado(oleada)}
              >
                {oleada.estado === 'pendiente' ? 'Marcar pagado' : 'Marcar pendiente'}
              </button>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</div>