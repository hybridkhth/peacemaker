<script>
	import "bootstrap/dist/css/bootstrap.min.css";
	import "bootstrap/dist/js/bootstrap.bundle.min.js";
	import { pb, user, login } from "$lib/pocketbase";
	import { goto } from "$app/navigation";
	import MemberCountCelebration from "$lib/components/MemberCountCelebration.svelte";
	import { onMount } from "svelte";

	export let data;

	let showCelebration = false;
	let oldMemberCount = 0;
	let newMemberCount = 0;

	onMount(() => {
		// Check if member count has changed
		const storedCount = parseInt(
			localStorage.getItem("lastKnownMemberCount") || "0",
		);
		const currentCount = parseInt(data.memberCount);

		if (storedCount > 0 && currentCount > storedCount) {
			// Member count increased!
			oldMemberCount = storedCount;
			newMemberCount = currentCount;
			showCelebration = true;
		}

		// Update the stored count
		localStorage.setItem("lastKnownMemberCount", currentCount.toString());
	});

	function closeCelebration() {
		showCelebration = false;
	}

	// dummy links
	const socialAccounts = [
		{
			name: "khmerthaipeace@gmail.com",
			url: "mailto:khmerthaipeace@gmail.com",
		},
		{
			name: "discord",
			url: "https://discord.gg/27XAgTgucJ",
		},
	];
</script>

{#if showCelebration}
	<MemberCountCelebration
		oldCount={oldMemberCount}
		newCount={newMemberCount}
		onComplete={closeCelebration}
	/>
{/if}

<div class="d-flex flex-column min-vh-100">
	<nav class="navbar bg-light container-fluid position-relative p-2">
		<div class="d-flex align-items-center gap-3">
			<a class="navbar-brand m-0" href="/">Peacemaker</a>
			<div class="d-flex gap-3">
				<a
					class="nav-link text-secondary d-none d-md-block"
					href="/sources">Sources</a
				>
				<a class="nav-link text-secondary" href="/stances">Stances</a>
			</div>
		</div>
		<div class="d-flex gap-2">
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
		</div>
	</nav>

	<div class="container mt-4 flex-grow-1">
		<slot />
	</div>

	<footer class="py-3 my-4 border-top mt-auto">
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
