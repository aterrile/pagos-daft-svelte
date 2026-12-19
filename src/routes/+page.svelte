<script lang="ts">
  import type { PageData } from './$types';
  import { enhance } from '$app/forms';

  let { data }: { data: PageData } = $props();

  let pendingCells = $state<Record<string, boolean>>({});

  function key(clienteId: number, anio: number, mes: number, campo: string) {
    return `${clienteId}-${anio}-${mes}-${campo}`;
  }

  function getRegistro(clienteId: number, anio: number, mes: number) {
    return data.facturacion.find(
      (f) => f.cliente_id === clienteId && f.anio === anio && f.mes === mes
    );
  }

  function mesHabilitado(fechaInicio: string, anio: number, mes: number) {
    const [y, m] = fechaInicio.split('-').map(Number);
    return anio > y || (anio === y && mes >= m);
  }

  const nombresMeses = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];
</script>

<div class="container-fluid py-4">
  <h1 class="mb-4">Facturación mensual</h1>

  {#if data.error}
    <div class="alert alert-danger">{data.error}</div>
  {/if}

  <div class="table-responsive">
    <table class="table table-bordered align-middle">
      <thead class="table-dark">
        <tr>
          <th>Cliente</th>
          {#each data.meses as m}
            <th class="text-center">{nombresMeses[m.mes - 1]} / {m.anio}</th>
          {/each}
        </tr>
      </thead>
      <tbody>
        {#each data.clientes as cliente (cliente.id)}
          <tr>
            <td class="fw-semibold">{cliente.nombre}</td>
            {#each data.meses as m}
              {@const habilitado = mesHabilitado(cliente.fecha_inicio, m.anio, m.mes)}
              {@const reg = getRegistro(cliente.id, m.anio, m.mes)}
              {@const kFact = key(cliente.id, m.anio, m.mes, 'facturado')}
              {@const kPag = key(cliente.id, m.anio, m.mes, 'pagado')}
              {@const idFact = `fact-${cliente.id}-${m.anio}-${m.mes}`}
              {@const idPag = `pag-${cliente.id}-${m.anio}-${m.mes}`}
              <td class="text-center">
                {#if habilitado}
                  <form method="POST" action="?/toggle" use:enhance={() => {
                    pendingCells[kFact] = true;
                    return async ({ update }) => {
                      await update({ reset: false });
                      pendingCells[kFact] = false;
                    };
                  }}>
                    <input type="hidden" name="cliente_id" value={cliente.id} />
                    <input type="hidden" name="anio" value={m.anio} />
                    <input type="hidden" name="mes" value={m.mes} />
                    <input type="hidden" name="campo" value="facturado" />
                    <input type="hidden" name="valor" value={String(!(reg?.facturado ?? false))} />
                    <div class="form-check form-switch mb-1" class:opacity-50={pendingCells[kFact]}>
                      <input
                        id={idFact}
                        class="form-check-input"
                        type="checkbox"
                        checked={reg?.facturado ?? false}
                        onchange={(e) => (e.currentTarget.form?.requestSubmit())}
                      />
                      <label for={idFact} class="form-check-label small">Facturado</label>
                    </div>
                  </form>

                  <form method="POST" action="?/toggle" use:enhance={() => {
                    pendingCells[kPag] = true;
                    return async ({ update }) => {
                      await update({ reset: false });
                      pendingCells[kPag] = false;
                    };
                  }}>
                    <input type="hidden" name="cliente_id" value={cliente.id} />
                    <input type="hidden" name="anio" value={m.anio} />
                    <input type="hidden" name="mes" value={m.mes} />
                    <input type="hidden" name="campo" value="pagado" />
                    <input type="hidden" name="valor" value={String(!(reg?.pagado ?? false))} />
                    <div class="form-check form-switch" class:opacity-50={pendingCells[kPag]}>
                      <input
                        id={idPag}
                        class="form-check-input"
                        type="checkbox"
                        checked={reg?.pagado ?? false}
                        onchange={(e) => (e.currentTarget.form?.requestSubmit())}
                      />
                      <label for={idPag} class="form-check-label small">Pagado</label>
                    </div>
                  </form>
                {:else}
                  <span class="text-muted">—</span>
                {/if}
              </td>
            {/each}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</div>

<style>
  .opacity-50 {
    opacity: 0.5;
    pointer-events: none;
  }
</style>