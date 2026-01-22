<script>
    import { createEventDispatcher } from "svelte";
    export let post;
    export let nationality;

    const dispatch = createEventDispatcher();

    function handleMarkDone() {
        if (!window.confirm("Done?")) return;
        dispatch("done", post);
    }

    function copyToClipboard(e, text) {
        navigator.clipboard.writeText(text).then(() => {
            const btn = e.target;
            btn.innerText = "Copied";
            setTimeout(() => (btn.innerText = "Copy"), 2000);
        });
    }
</script>

<div
    class="card mb-3 shadow-sm {post.priority
        ? 'border-danger border-2'
        : 'border-0'}"
>
    {#if post.priority}
        <div class="card-header bg-danger text-white fw-bold pulse-urgent">
            🚨 URGENT MISSION
        </div>
    {/if}
    <div
        class="card-body pt-4 {post.priority ? 'bg-danger bg-opacity-10' : ''}"
    >
        <div
            class="d-flex justify-content-between align-items-start mb-3 gap-3"
        >
            <div class="flex-grow-1">
                <a
                    href={post.url}
                    class="card-title h5 fw-bold mb-1 text-wrap d-inline text-decoration-underline link-primary"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    {post.title || "Untitled Assignment"}
                </a>
                <div class="d-flex gap-2 mt-2">
                    {#if post.report}
                        <span class="badge bg-danger shadow-sm">Report</span>
                    {/if}
                    {#if post.promote}
                        <span class="badge bg-warning text-dark shadow-sm"
                            >Promote</span
                        >
                    {/if}
                </div>
            </div>
            <!-- Mark Done Button -->
            <button
                class="btn {post.priority
                    ? 'btn-danger'
                    : 'btn-success'} pulse-btn fw-bold shadow-sm text-nowrap"
                on:click={handleMarkDone}
            >
                Mark Done
            </button>
        </div>

        <div class="flex-grow-1 overflow-hidden">
            <!-- Mission Progress -->
            <div class="d-flex justify-content-between mb-2">
                <span class="text-muted small fw-bold">Mission Progress</span>
                <span class="fw-bold small"
                    >{post.currentTally || 0}/{post.targetTally || 50}</span
                >
            </div>
            <div class="progress mb-4" style="height: 8px; border-radius: 4px;">
                <div
                    class="progress-bar {post.priority
                        ? 'bg-danger'
                        : 'bg-success'}"
                    role="progressbar"
                    style="width: {Math.min(
                        100,
                        ((post.currentTally || 0) / (post.targetTally || 50)) *
                            100,
                    )}%"
                    aria-valuenow={post.currentTally || 0}
                    aria-valuemin="0"
                    aria-valuemax={post.targetTally || 50}
                ></div>
            </div>
            <!-- Khmer User Views -->
            {#if nationality == "khmer"}
                {#if post.kh_kh}
                    <div
                        class="p-3 bg-light rounded border position-relative mb-3"
                    >
                        <div
                            class="d-flex justify-content-between align-items-start mb-2"
                        >
                            <span class="small fw-bold text-secondary">
                                What to say to the Cambodian side:
                            </span>
                            <button
                                class="btn btn-sm btn-link p-0 text-decoration-none text-muted"
                                on:click={(e) => copyToClipboard(e, post.kh_kh)}
                            >
                                Copy
                            </button>
                        </div>
                        <div>{post.kh_kh}</div>
                    </div>
                {/if}
                {#if post.kh_th}
                    <div
                        class="p-3 bg-light rounded border position-relative mb-3"
                    >
                        <div
                            class="d-flex justify-content-between align-items-start mb-2"
                        >
                            <span class="small fw-bold text-secondary">
                                What to say to the Thai side:
                            </span>
                            <button
                                class="btn btn-sm btn-link p-0 text-decoration-none text-muted"
                                on:click={(e) => copyToClipboard(e, post.kh_th)}
                            >
                                Copy
                            </button>
                        </div>
                        <div>{post.kh_th}</div>
                    </div>
                {/if}
            {/if}

            <!-- Thai User Views -->
            {#if nationality == "thai"}
                {#if post.th_kh}
                    <div
                        class="p-3 bg-light rounded border position-relative mb-3"
                    >
                        <div
                            class="d-flex justify-content-between align-items-start mb-2"
                        >
                            <span class="small fw-bold text-secondary">
                                What to say to the Cambodian side
                            </span>
                            <button
                                class="btn btn-sm btn-link p-0 text-decoration-none text-muted"
                                on:click={(e) => copyToClipboard(e, post.th_kh)}
                            >
                                Copy
                            </button>
                        </div>
                        <div>{post.th_kh}</div>
                    </div>
                {/if}
                {#if post.th_th}
                    <div
                        class="p-3 bg-light rounded border position-relative mb-3"
                    >
                        <div
                            class="d-flex justify-content-between align-items-start mb-2"
                        >
                            <span class="small fw-bold text-secondary">
                                What to say to the Thai side
                            </span>
                            <button
                                class="btn btn-sm btn-link p-0 text-decoration-none text-muted"
                                on:click={(e) => copyToClipboard(e, post.th_th)}
                            >
                                Copy
                            </button>
                        </div>
                        <div>{post.th_th}</div>
                    </div>
                {/if}
            {/if}
        </div>
    </div>
</div>

<style>
    .pulse-btn:active {
        transform: scale(0.95);
    }
    .pulse-urgent {
        animation: pulse-red 2s infinite;
    }

    @keyframes pulse-red {
        0% {
            box-shadow: 0 0 0 0 rgba(220, 53, 69, 0.7);
        }
        70% {
            box-shadow: 0 0 0 10px rgba(220, 53, 69, 0);
        }
        100% {
            box-shadow: 0 0 0 0 rgba(220, 53, 69, 0);
        }
    }
</style>
