<script>
    import { user, login } from "$lib/pocketbase";
    import { fade } from "svelte/transition";
    import ReviewCard from "$lib/components/ReviewCard.svelte";

    let { data } = $props();
    let posts = $state(data.posts || []);
    let stances = $state(data.stances || []);

    function updateCache() {
        localStorage.setItem("cachedReviews", JSON.stringify($state.snapshot(posts)));
        localStorage.setItem("cachedStances", JSON.stringify($state.snapshot(stances)));
    }

    function onAccept({ post, needs, stanceId, promote, report }) {
        posts = posts.filter((p) => p.id !== post.id);
        updateCache();
        
        const approvedPosts = JSON.parse(localStorage.getItem("cachedPosts")) || [];
        approvedPosts.push({
            ...post,
            needs,
            promote,
            report,
            expand: { stance: stances.find((s) => s.id === stanceId) },
        });
        localStorage.setItem("cachedPosts", JSON.stringify(approvedPosts));
    }

    function onReject(post) {
        posts = posts.filter((p) => p.id !== post.id);
        updateCache();
    }

    function onDefer(post) {
        posts = [...posts.filter((p) => p.id != post.id), post];
        updateCache();
    }
</script>

<h2 class="fw-bold mb-3">Post Reviews 🔬</h2>

{#if !$user}
    <button class="btn btn-primary" onclick={login}>login</button>
{/if}

<div class="card-stack-container position-relative">
    {#if posts.length > 0}
        {#key posts[0].id}
            <ReviewCard 
                post={posts[0]} 
                bind:stances={stances}
                {updateCache}
                {onAccept}
                {onReject}
                {onDefer}
            />
        {/key}
    {:else}
        <div class="text-center py-5" in:fade>
            <div class="display-1 mb-3">🎉</div>
            <h3 class="fw-bold">All Cleared!</h3>
            <p class="text-muted">No pending posts to review.</p>
        </div>
    {/if}
</div>

<style>
    .card-stack-container {
        min-height: 400px;
        display: flex;
        justify-content: center;
        align-items: flex-start;
    }
</style>
