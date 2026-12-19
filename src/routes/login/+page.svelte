<script lang="ts">
  import type { ActionData } from './$types';
  let { form }: { form: ActionData } = $props();
</script>

<div class="container" style="max-width: 400px; margin-top: 5rem;">
  <h1 class="mb-4">Acceso</h1>

  {#if form?.error}
    <div class="alert alert-danger">{form.error}</div>
  {/if}

  <form method="POST">
    <div class="mb-3">
      <label for="email" class="form-label">Email</label>
      <input type="email" id="email" name="email" class="form-control" required />
    </div>
    <div class="mb-3">
      <label for="password" class="form-label">Contraseña</label>
      <input type="password" id="password" name="password" class="form-control" required />
    </div>
    <button type="submit" class="btn btn-primary w-100">Ingresar</button>
  </form>
</div>