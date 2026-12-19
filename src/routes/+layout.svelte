<script lang="ts">
	import 'bootswatch/dist/materia/bootstrap.min.css';
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';
	import { onMount } from 'svelte';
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
	<div class="admin-layout">
		<aside class="admin-sidebar">
			<div class="admin-brand">
				<img src="https://daft.cl/assets/img/logo.png" alt="Pagos Daft" />
			</div>
			<nav class="admin-nav">
				<a class="admin-nav-link" class:active={page.url.pathname === '/'} href="/">
					Facturación mensual
				</a>
				<a class="admin-nav-link" class:active={page.url.pathname === '/clientes'} href="/clientes">
					Clientes
				</a>
				<a class="admin-nav-link" class:active={page.url.pathname === '/trabajos'} href="/trabajos">
					Trabajos
				</a>
				<hr class="admin-nav-sep" />
				<form method="POST" action="/logout">
					<button type="submit" class="admin-nav-link admin-nav-button">Salir</button>
				</form>
			</nav>
		</aside>

		<div class="admin-main">
			<header class="admin-topbar">
				<form method="POST" action="/logout">
					<button type="submit" class="btn btn-primary btn-sm">Cerrar sesión</button>
				</form>
			</header>
			<main class="admin-content">
				{@render children()}
			</main>
		</div>
	</div>
{:else}
	{@render children()}
{/if}