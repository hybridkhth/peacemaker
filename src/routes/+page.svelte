<script>
    import { pb } from "$lib/pocketbase";
    import WelcomeScreen from "$lib/components/WelcomeScreen.svelte";
    import ProposePostModal from "$lib/components/ProposePostModal.svelte";
    import PostCard from "$lib/components/PostCard.svelte";
    import SidebarStats from "$lib/components/SidebarStats.svelte";
    import { fade, fly, scale } from "svelte/transition";
    import { onMount } from "svelte";

    export let data;
    let posts = [];

    onMount(() => {
        // Add them one by one for staggering, or all at once if delay handles it
        data.posts.forEach((post, i) => {
            setTimeout(() => (posts = [...posts, post]), i * 100); // Matches your delay for smooth staggering
        });
    });
    let successfulPosts = data.successfulPosts;

    let nationality = localStorage.getItem("nationality");

    let showWelcomeScreen = !localStorage.getItem("welcomeAlreadyShown");
    showWelcomeScreen = false; // hide for the aws verifier
    localStorage.setItem("welcomeAlreadyShown", "1");

    let completedPosts = JSON.parse(
        localStorage.getItem("completedPosts") || "[]",
    );

    // Overlay Logic
    let showCounterOverlay = false;
    let overlayTally = 0;

    // Modal Element
    let proposeModal;

    function triggerCounterAnimation(currentTally) {
        overlayTally = currentTally;
        showCounterOverlay = true;
        // Wait for zoom in, then increment
        setTimeout(() => overlayTally++, 600);
        // Hide after user registers the change
        setTimeout(() => (showCounterOverlay = false), 2000);
    }

    // Calculate User Stats
    $: totalContributions = completedPosts.length;
</script>

{#if showWelcomeScreen}
    <WelcomeScreen
        on:complete={() => (
            (showWelcomeScreen = false),
            (nationality = localStorage.getItem("nationality"))
        )}
    />
{:else}
    <div class="row">
        <!-- Main Content: Active Assignments -->
        <div class="col-lg-8">
            <div class="d-flex justify-content-between align-items-center mb-4">
                <button
                    hidden
                    class="btn btn-dark"
                    data-bs-toggle="modal"
                    data-bs-target="#modal"
                    onclick={() => proposeModal.reset()}
                >
                    Propose New Post
                </button>
            </div>

            {#each posts as post, i (post.id)}
                <div
                    in:fly={{ y: 100, duration: 100, delay: (i + 1) * 500 }}
                    out:fade
                >
                    <PostCard
                        {post}
                        {nationality}
                        on:done={() => {
                            // Trigger Animation
                            triggerCounterAnimation(post.currentTally);

                            // Create ripple/pulse effect visually if needed, but handled by logic below
                            pb.send(`/done/${post.id}`, {
                                method: "POST",
                            });
                            // Optimistic update
                            completedPosts = [...completedPosts, post.id];
                            localStorage.setItem(
                                "completedPosts",
                                JSON.stringify(completedPosts),
                            );
                            // Remove from view
                            posts = posts.filter(({ id }) => id !== post.id);
                            localStorage.setItem(
                                "cachedPosts",
                                JSON.stringify(posts),
                            );
                        }}
                    />
                </div>
            {/each}

            {#if posts.length === 0}
                <div class="text-center py-5 text-muted">
                    <p>No active assignments at the moment. Good job!</p>
                </div>
            {/if}
        </div>

        <!-- Sidebar: User Stats & History -->
        {#if totalContributions > 0 || successfulPosts.length > 0}
            <SidebarStats {totalContributions} {successfulPosts} />
        {/if}
    </div>
{/if}

<!-- Modal -->
<ProposePostModal bind:this={proposeModal} {nationality} />

<!-- Counter Overlay -->
{#if showCounterOverlay}
    <div
        class="counter-overlay d-flex flex-column align-items-center justify-content-center"
        in:fade
        out:fade
    >
        <div class="text-center" in:scale={{ start: 0.8, duration: 300 }}>
            <div
                class="display-1 fw-bold text-success"
                style="font-size: 6rem; text-shadow: 0 4px 20px rgba(25, 135, 84, 0.3);"
            >
                {overlayTally.toLocaleString()}
            </div>
        </div>
    </div>
{/if}

<style>
    .counter-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(255, 255, 255, 0.95);
        z-index: 9999;
        backdrop-filter: blur(5px);
    }
    @keyframes check-pop {
        0% {
            transform: scale(0);
            opacity: 0;
        }
        50% {
            transform: scale(1.2);
        }
        100% {
            transform: scale(1);
            opacity: 1;
        }
    }
</style>
