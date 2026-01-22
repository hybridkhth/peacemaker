<script>
    export let totalContributions;
    export let successfulPosts;
</script>

<div class="col-lg-4">
    <!-- User Impact Widget -->
    <div class="card shadow-sm border-0 mb-4 bg-light">
        <div class="card-body">
            <h5 class="card-title fw-bold">Your Impact 🕊️</h5>
            <div class="row text-center mt-3 g-2">
                <div class="col-6">
                    <h3 class="fw-bold text-primary mb-1">
                        {totalContributions}
                    </h3>
                    <small class="text-muted">Contributions</small>
                </div>
                <div class="col-6">
                    <h3 class="fw-bold text-success mb-1">
                        {successfulPosts.length}
                    </h3>
                    <small class="text-muted">Success Stories</small>
                </div>
            </div>
        </div>
    </div>

    <!-- Recent Wins -->
    <div class="card shadow-sm border-0">
        <div class="card-header bg-white fw-bold">Recent Wins 🏆</div>
        <ul class="list-group list-group-flush">
            {#each successfulPosts.slice(0, 5) as post}
                <li
                    class="list-group-item d-flex justify-content-between align-items-center"
                >
                    <div class="text-truncate" style="max-width: 200px;">
                        <a href={post.url} class="d-block text-muted"
                            >{post.url}</a
                        >
                        <small class="d-block text-success"
                            >{post.targetTally} people {post.report
                                ? "reported"
                                : "commented"}!</small
                        >
                    </div>
                    <span class="badge bg-success rounded-pill">Resolved</span>
                </li>
            {/each}
            {#if successfulPosts.length === 0}
                <li class="list-group-item text-muted small text-center">
                    No resolved cases yet.
                </li>
            {/if}
        </ul>
    </div>
</div>
