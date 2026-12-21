<script lang="ts">
  import type { PageData } from "./$types";
  import { enhance } from "$app/forms";
  import { goto } from "$app/navigation";

  let { data }: { data: PageData } = $props();

  let editingId = $state<number | null>(null);
  let pendingCreate = $state(false);
  let pendingEdit = $state<number | null>(null);
  let pendingEstado = $state<number | null>(null);

  const estados = [
    { value: "en_proceso", label: "En proceso", badge: "bg-secondary" },
    { value: "terminado", label: "Terminado", badge: "bg-info text-dark" },
    { value: "facturado", label: "Facturado", badge: "bg-warning text-dark" },
    { value: "pagado", label: "Pagado", badge: "bg-primary" },
    { value: "finalizado", label: "Finalizado", badge: "bg-success" },
  ];

  function labelEstado(v: string) {
    return estados.find((e) => e.value === v)?.label ?? v;
  }
  function badgeEstado(v: string) {
    return estados.find((e) => e.value === v)?.badge ?? "bg-secondary";
  }

  function aplicarFiltro() {
    const cliente = (
      document.getElementById("filtro-cliente") as HTMLSelectElement
    ).value;
    const estado = (
      document.getElementById("filtro-estado") as HTMLSelectElement
    ).value;
    const params = new URLSearchParams();
    if (cliente) params.set("cliente", cliente);
    if (estado) params.set("estado", estado);
    goto(`?${params.toString()}`, { keepFocus: true, noScroll: true });
  }
</script>

<div>
  <h1>Trabajos</h1>

  {#if data.error}
    <div class="alert alert-danger">{data.error}</div>
  {/if}

  <div class="card mb-4">
    <div class="card-body">
      <h5 class="card-title">Nuevo trabajo</h5>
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
        <div class="col-md-3">
          <label for="nuevo-cliente" class="form-label">Cliente</label>
          <select
            id="nuevo-cliente"
            name="cliente_id"
            class="form-select"
            required
          >
            <option value="">Seleccionar...</option>
            {#each data.clientes as c}
              <option value={c.id}>{c.nombre}</option>
            {/each}
          </select>
        </div>
        <div class="col-md-4">
          <label for="nuevo-concepto" class="form-label">Concepto</label>
          <input
            id="nuevo-concepto"
            type="text"
            name="concepto"
            class="form-control"
            required
          />
        </div>
        <div class="col-md-2">
          <label for="nuevo-monto" class="form-label">Monto</label>
          <input
            id="nuevo-monto"
            type="number"
            name="monto"
            class="form-control"
            min="1"
            required
          />
        </div>
        <div class="col-md-3">
          <button
            type="submit"
            class="btn btn-primary w-100"
            disabled={pendingCreate}
          >
            {pendingCreate ? "Guardando..." : "Agregar"}
          </button>
        </div>
      </form>
    </div>
  </div>

  <div class="row g-2 mb-3">
    <div class="col-md-3">
      <select id="filtro-cliente" class="form-select" onchange={aplicarFiltro}>
        <option value="">Todos los clientes</option>
        {#each data.clientes as c}
          <option value={c.id} selected={String(c.id) === data.filtroCliente}>
            {c.nombre}
          </option>
        {/each}
      </select>
    </div>
    <div class="col-md-3">
      <select id="filtro-estado" class="form-select" onchange={aplicarFiltro}>
        <option value="">Todos los estados</option>
        {#each estados as e}
          <option value={e.value} selected={e.value === data.filtroEstado}>
            {e.label}
          </option>
        {/each}
      </select>
    </div>
  </div>

  <div class="table-responsive">
    <table class="table align-middle">
      <thead>
        <tr>
          <th>Cliente</th>
          <th>Concepto</th>
          <th>Monto</th>
          <th>Estado</th>
          <th>Creado</th>
          <th>Modificado</th>
          <th class="text-end">Acciones</th>
        </tr>
      </thead>
      <tbody>
        {#each data.trabajos as t (t.id)}
          {#if editingId === t.id}
            <tr>
              <td colspan="7">
                <form
                  method="POST"
                  action="?/editar"
                  class="row g-2 align-items-end"
                  use:enhance={() => {
                    pendingEdit = t.id;
                    return async ({ update }) => {
                      await update({ reset: false });
                      pendingEdit = null;
                      editingId = null;
                    };
                  }}
                >
                  <input type="hidden" name="id" value={t.id} />
                  <div class="col-md-3">
                    <select name="cliente_id" class="form-select" required>
                      {#each data.clientes as c}
                        <option value={c.id} selected={c.id === t.cliente_id}>
                          {c.nombre}
                        </option>
                      {/each}
                    </select>
                  </div>
                  <div class="col-md-4">
                    <input
                      type="text"
                      name="concepto"
                      class="form-control"
                      value={t.concepto}
                      required
                    />
                  </div>
                  <div class="col-md-2">
                    <input
                      type="number"
                      name="monto"
                      class="form-control"
                      value={t.monto}
                      min="1"
                      required
                    />
                  </div>
                  <div class="col-md-3 text-end">
                    <button
                      type="submit"
                      class="btn btn-primary btn-sm"
                      disabled={pendingEdit === t.id}
                    >
                      {pendingEdit === t.id ? "Guardando..." : "Guardar"}
                    </button>
                    <button
                      type="button"
                      class="btn btn-outline-secondary btn-sm"
                      onclick={() => (editingId = null)}
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              </td>
            </tr>
          {:else}
            <tr>
              <td>{t.clientes?.nombre ?? "—"}</td>
              <td>{t.concepto}</td>
              <td>${t.monto.toLocaleString("es-CL")}</td>
              <td>
                <span class="badge {badgeEstado(t.estado)}">
                  {labelEstado(t.estado)}
                </span>
              </td>
              <td class="small text-muted">
                {new Date(t.created_at).toLocaleDateString("es-CL")}
              </td>
              <td class="small text-muted">
                {new Date(t.updated_at).toLocaleDateString("es-CL")}
              </td>
              <td class="text-end">
                <form
                  method="POST"
                  action="?/cambiarEstado"
                  class="d-inline-flex align-items-center gap-1"
                  use:enhance={() => {
                    pendingEstado = t.id;
                    return async ({ update }) => {
                      await update({ reset: false });
                      pendingEstado = null;
                    };
                  }}
                >
                  <input type="hidden" name="id" value={t.id} />
                  <select
                    name="estado"
                    class="form-select form-select-sm estado-select badge {badgeEstado(
                      t.estado,
                    )}"
                    onchange={(e) => e.currentTarget.form?.requestSubmit()}
                  >
                    {#each estados as e}
                      <option value={e.value} selected={e.value === t.estado}>
                        {e.label}
                      </option>
                    {/each}
                  </select>
                </form>
                <button
                  type="button"
                  class="btn btn-outline-primary btn-sm ms-1"
                  onclick={() => (editingId = t.id)}
                >
                  Editar
                </button>
              </td>
            </tr>
          {/if}
        {/each}
      </tbody>
    </table>
  </div>
</div>
