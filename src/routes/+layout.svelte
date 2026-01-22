<script>
	import "bootstrap/dist/css/bootstrap.min.css";
	import "bootstrap/dist/js/bootstrap.bundle.min.js";
	import { pb, user, login } from "$lib/pocketbase";
	import { goto } from "$app/navigation";

	export let data;

	// dummy links
	const socialAccounts = [
		{
			name: "discord",
			url: "https://discord.gg/27XAgTgucJ",
		},
		{
			name: "facebook",
			url: "https://www.facebook.com/peacemaker",
		},
		{
			name: "x",
			url: "https://x.com/PMaker45266",
		},
		{
			name: "youtube",
			url: "https://www.youtube.com/@peaceKhmerThai",
		},
		{
			name: "tiktok",
			url: "https://www.tiktok.com/@peacemakerkhth",
		},
	];
</script>

<div class="d-flex flex-column min-vh-100">
	<nav class="navbar bg-light container-fluid position-relative p-2">
		<a class="navbar-brand" href="/">Peacemaker</a>
		<button class="btn btn-secondary">
			{data.memberCount} Peacemakers
		</button>
		{#if $user}
			<button
				class="btn btn-primary"
				onclick={() => goto("/delete-profile")}
			>
				{$user.name}
			</button>
		{:else}
			<button class="btn btn-primary" onclick={login}>login</button>
		{/if}
	</nav>

	<div class="container mt-4 flex-grow-1">
		<slot />
	</div>

	<footer class="py-3 my-4 border-top mt-auto">
		<div
			class="container d-flex justify-content-center align-items-center gap-3"
		>
			<a
				class="text-secondary"
				href="mailto:khmerthaipeace@gmail.com"
				target="_blank"
				aria-label="khmerthaipeace@gmail.com"
			>
				khmerthaipeace@gmail.com
			</a>
		</div>
		<div
			class="container d-flex justify-content-center align-items-center gap-3"
		>
			{#each socialAccounts as account}
				<a
					class="text-secondary"
					href={account.url}
					target="_blank"
					aria-label={account.name}
				>
					{account.name}
				</a>
			{/each}
		</div>
	</footer>
</div>
