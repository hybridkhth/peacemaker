<script>
	import "bootstrap/dist/css/bootstrap.min.css";
	import "bootstrap/dist/js/bootstrap.bundle.min.js";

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
	<nav class="navbar navbar-expand-lg navbar-light bg-light">
		<div class="container-fluid">
			<a class="navbar-brand" href="/">Peacemaker</a>
		</div>
	</nav>

	<div class="container mt-4 flex-grow-1">
		<slot />
	</div>

	<footer class="py-3 my-4 border-top mt-auto">
		<div class="container d-flex justify-content-center align-items-center">
			<ul class="nav list-unstyled d-flex">
				{#each socialAccounts as account}
					<li class="ms-3">
						<a
							class="text-secondary"
							href={account.url}
							target="_blank"
							aria-label={account.name}
						>
							{account.name}
						</a>
					</li>
				{/each}
			</ul>
		</div>
	</footer>
</div>
