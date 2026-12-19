<script lang="ts">
  import 'bootstrap/dist/css/bootstrap.min.css';
  import favicon from '#lib/assets/favicon.svg';
  import type { LayoutProps } from './$types';
  import { onMount } from 'svelte';
  import { invalidateAll } from '$app/navigation';
  import { page } from '$app/state';

  let { children, data }: LayoutProps = $props();

  onMount(async () => {
    await import('bootstrap/dist/js/bootstrap.bundle.min.js');
  });

</script>

<svelte:head>
  <link rel="icon" href={favicon} />
</svelte:head>

{#if data.session && page.url.pathname !== '/login'}
  <nav class="navbar navbar-light bg-light px-3">
    <span class="navbar-brand">Pagos Daft</span>
    <form method="POST" action="/logout">
      <button type="submit" class="btn btn-outline-secondary btn-sm">Cerrar sesión</button>
    </form>
  </nav>
{/if}

{@render children()}