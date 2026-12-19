<script lang="ts">
  import type { ActionData } from './$types';

  let { form }: { form: ActionData } = $props();
</script>

<svelte:head>
  <title>Acceso · Pagos Daft</title>
</svelte:head>

<div class="login-page">
  <div class="login-card">
    <div class="login-logo">
      <img src="https://daft.cl/assets/img/logo.png" alt="Pagos Daft" />
    </div>

    <h1 class="login-title">Iniciar sesión</h1>

    {#if form?.error}
      <div class="login-error">{form.error}</div>
    {/if}

    <form method="POST" class="login-form">
      <div class="login-field">
        <label for="email">Correo electrónico</label>
        <input
          id="email"
          type="email"
          name="email"
          placeholder="tu@correo.cl"
          autocomplete="email"
          required
        />
      </div>

      <div class="login-field">
        <label for="password">Contraseña</label>
        <input
          id="password"
          type="password"
          name="password"
          placeholder="••••••••"
          autocomplete="current-password"
          required
        />
      </div>

      <button type="submit" class="login-btn">Ingresar</button>
    </form>
  </div>
</div>

<style>
  .login-page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #eef2f7 0%, #dde7f0 100%);
    padding: 1.5rem;
  }

  .login-card {
    width: 100%;
    max-width: 400px;
    background: #fff;
    border-radius: 16px;
    padding: 2.5rem 2rem;
    box-shadow: 0 10px 40px rgba(38, 50, 56, 0.12);
  }

  .login-logo {
    text-align: center;
    margin-bottom: 1.5rem;
  }

  .login-logo img {
    max-width: 160px;
    height: auto;
  }

  .login-title {
    font-size: 1.25rem;
    font-weight: 500;
    color: #37474f;
    text-align: center;
    margin-bottom: 1.75rem;
  }

  .login-error {
    background: #fdecea;
    color: #b71c1c;
    font-size: 0.88rem;
    padding: 0.65rem 0.9rem;
    border-radius: 8px;
    margin-bottom: 1.25rem;
    text-align: center;
  }

  .login-form {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }

  .login-field {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .login-field label {
    font-size: 0.82rem;
    font-weight: 500;
    color: #546e7a;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  .login-field input {
    padding: 0.75rem 0.9rem;
    font-size: 0.95rem;
    border: 1px solid #cfd8dc;
    border-radius: 10px;
    background: #fafbfc;
    color: #37474f;
    transition: border-color 0.15s, box-shadow 0.15s, background-color 0.15s;
    outline: none;
  }

  .login-field input:focus {
    border-color: #2196f3;
    background: #fff;
    box-shadow: 0 0 0 3px rgba(33, 150, 243, 0.15);
  }

  .login-field input::placeholder {
    color: #b0bec5;
  }

  .login-btn {
    margin-top: 0.5rem;
    padding: 0.8rem;
    font-size: 0.95rem;
    font-weight: 500;
    color: #fff;
    background: #2196f3;
    border: none;
    border-radius: 10px;
    cursor: pointer;
    transition: background-color 0.15s, transform 0.05s, box-shadow 0.15s;
  }

  .login-btn:hover {
    background: #1e88e5;
  }

  .login-btn:active {
    transform: translateY(1px);
  }

  .login-btn:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px rgba(33, 150, 243, 0.35);
  }
</style>