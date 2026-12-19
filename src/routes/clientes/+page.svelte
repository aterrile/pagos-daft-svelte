<script lang="ts">
  import type { PageData } from './$types';
  import { enhance } from '$app/forms';

  let { data }: { data: PageData } = $props();

  let editingId = $state<number | null>(null);
  let pendingDelete = $state<number | null>(null);
  let pendingCreate = $state(false);
  let pendingEdit = $state<number | null>(null);

  function startEdit(cliente: { id: number; nombre: string; fecha_inicio: string; paga_mensualidad: boolean }) {
    editingId = cliente.id;
  }

  function cancelEdit() {
    editingId = null;
  }
</script>

<div>
  <h1>Clientes</h1>

  {#if data.error}
    <div class="alert alert-danger">{data.error}</div>
  {/if}

  <div class="card mb-4">
    <div class="card-body">
      <h5 class="card-title">Nuevo cliente</h5>
      <form
        method="POST"
        action="?/crear"
        class="row g-3 align-items-end"
        use:enhance={() => {
          pendingCreate = true;
          return async ({ update }) => {
            await update({ reset: true });
            pendingCreate = false;
          };
        }}
      >
        <div class="col-md-4">
          <label for="nuevo-nombre" class="form-label">Nombre</label>
          <input id="nuevo-nombre" type="text" name="nombre" class="form-control" required />
        </div>
        <div class="col-md-3">
          <label for="nuevo-fecha" class="form-label">Fecha de inicio</label>
          <input id="nuevo-fecha" type="date" name="fecha_inicio" class="form-control" required />
        </div>
        <div class="col-md-3">
          <div class="form-check form-switch mt-4">
            <input id="nuevo-paga" type="checkbox" name="paga_mensualidad" class="form-check-input" checked />
            <label for="nuevo-paga" class="form-check-label">Paga mensualidad</label>
          </div>
        </div>
        <div class="col-md-2">
          <button type="submit" class="btn btn-primary w-100" disabled={pendingCreate}>
            {pendingCreate ? 'Guardando...' : 'Agregar'}
          </button>
        </div>
      </form>
    </div>
  </div>

  <div class="table-responsive">
    <table class="table align-middle">
      <thead>
        <tr>
          <th>Nombre</th>
          <th>Fecha de inicio</th>
          <th>Paga mensualidad</th>
          <th class="text-end">Acciones</th>
        </tr>
      </thead>
      <tbody>
        {#each data.clientes as cliente (cliente.id)}
          {#if editingId === cliente.id}
            <tr>
              <td colspan="4">
                <form
                  method="POST"
                  action="?/editar"
                  class="row g-2 align-items-end"
                  use:enhance={() => {
                    pendingEdit = cliente.id;
                    return async ({ update }) => {
                      await update({ reset: false });
                      pendingEdit = null;
                      editingId = null;
                    };
                  }}
                >
                  <input type="hidden" name="id" value={cliente.id} />
                  <div class="col-md-4">
                    <input type="text" name="nombre" class="form-control" value={cliente.nombre} required />
                  </div>
                  <div class="col-md-3">
                    <input type="date" name="fecha_inicio" class="form-control" value={cliente.fecha_inicio} required />
                  </div>
                  <div class="col-md-2">
                    <div class="form-check form-switch">
                      <input
                        id="edit-paga-{cliente.id}"
                        type="checkbox"
                        name="paga_mensualidad"
                        class="form-check-input"
                        checked={cliente.paga_mensualidad}
                      />
                      <label for="edit-paga-{cliente.id}" class="form-check-label">Paga mensualidad</label>
                    </div>
                  </div>
                  <div class="col-md-3 text-end">
                    <button type="submit" class="btn btn-primary btn-sm" disabled={pendingEdit === cliente.id}>
                      {pendingEdit === cliente.id ? 'Guardando...' : 'Guardar'}
                    </button>
                    <button type="button" class="btn btn-outline-secondary btn-sm" onclick={cancelEdit}>
                      Cancelar
                    </button>
                  </div>
                </form>
              </td>
            </tr>
          {:else}
            <tr>
              <td>{cliente.nombre}</td>
              <td>{cliente.fecha_inicio}</td>
              <td>
                <span class="badge {cliente.paga_mensualidad ? 'bg-success' : 'bg-secondary'}">
                  {cliente.paga_mensualidad ? 'Sí' : 'No'}
                </span>
              </td>
              <td class="text-end">
                <button type="button" class="btn btn-outline-primary btn-sm me-1" onclick={() => startEdit(cliente)}>
                  Editar
                </button>
                <form
                  method="POST"
                  action="?/eliminar"
                  class="d-inline"
                  use:enhance={() => {
                    if (!confirm(`¿Eliminar a ${cliente.nombre}? Se eliminarán también sus registros de facturación.`)) {
                      return;
                    }
                    pendingDelete = cliente.id;
                    return async ({ update }) => {
                      await update({ reset: false });
                      pendingDelete = null;
                    };
                  }}
                >
                  <input type="hidden" name="id" value={cliente.id} />
                  <button type="submit" class="btn btn-outline-danger btn-sm" disabled={pendingDelete === cliente.id}>
                    {pendingDelete === cliente.id ? 'Eliminando...' : 'Eliminar'}
                  </button>
                </form>
              </td>
            </tr>
          {/if}
        {/each}
      </tbody>
    </table>
  </div>
</div>