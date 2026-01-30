<script>
    import { createEventDispatcher } from "svelte";
    export let post;
    export let nationality;

    const dispatch = createEventDispatcher();

    const copyToClipboard = (e, text) =>
        navigator.clipboard.writeText(text).then(() => {
            const btn = e.target;
            btn.innerText = "Copied";
            setTimeout(() => (btn.innerText = "Copy"), 2000);
        });
</script>

<div
    role="region"
    class="card shadow-lg {post.priority
        ? 'border-danger border-2'
        : 'border-0'} h-100"
>
    {#if post.priority}
        <div class="card-header bg-danger text-white fw-bold pulse-urgent">
            🚨 URGENT MISSION
        </div>
    {/if}
    <div
        class="card-body {post.priority
            ? 'border-danger border-4'
            : ''} d-flex flex-column"
    >
        <div class="d-flex justify-content-between align-items-start mb-3">
            <div class="flex-grow-1">
                <a
                    href={post.url}
                    class="text-decoration-none {post.priority
                        ? 'text-danger fw-bold'
                        : 'text-dark'} fs-4"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    {post.expand.stance.id.replace(/_/g, " ")}
                </a>
                <div class="d-flex gap-2 mt-2">
                    {#if post.report}
                        <span class="badge bg-danger shadow-sm">Report</span>
                    {/if}
                    {#if post.promote}
                        <span class="badge bg-success shadow-sm">Support</span>
                    {/if}
                    {#if post.priority}
                        <span class="badge bg-warning text-dark shadow-sm"
                            >Priority</span
                        >
                    {/if}
                </div>
            </div>
            <button
                class="btn {post.priority
                    ? 'btn-danger pulse-urgent'
                    : 'btn-success'} btn-lg pulse-btn fw-bold px-4 rounded-pill"
                onclick={() => dispatch("done")}
            >
                DONE ✓
            </button>
        </div>

        <!-- Progress Section -->
        <div class="mb-4">
            <div class="d-flex justify-content-between small mb-1 fw-bold">
                <span class="text-secondary">Progress</span>
                <span class="text-primary"
                    >{post.currentTally || 0} / {post.targetTally || 50}</span
                >
            </div>
            <div class="progress" style="height: 12px; border-radius: 6px;">
                <div
                    class="progress-bar progress-bar-striped progress-bar-animated {post.priority
                        ? 'bg-danger'
                        : 'bg-primary'}"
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
        </div>

        <div class="flex-grow-1 overflow-auto pe-1" style="max-height: 50vh;">
            <h6 class="fw-bold text-secondary mb-3 border-bottom pb-2">
                Response Strategies
            </h6>
            <div class="p-3 bg-light rounded border position-relative mb-3">
                <div
                    class="d-flex justify-content-between align-items-start mb-2"
                >
                    <span class="small fw-bold text-secondary"
                        >What to say to Cambodians</span
                    >
                    <button
                        class="btn btn-sm btn-link p-0 text-decoration-none text-muted"
                        onclick={(e) =>
                            copyToClipboard(
                                e,
                                nationality == "khmer"
                                    ? post.expand.stance.kh_kh
                                    : post.expand.stance.th_kh,
                            )}>Copy</button
                    >
                </div>
                <div class="small">
                    {nationality == "khmer"
                        ? post.expand.stance.kh_kh
                        : post.expand.stance.th_kh}
                </div>
            </div>
            <div class="p-3 bg-light rounded border position-relative mb-3">
                <div
                    class="d-flex justify-content-between align-items-start mb-2"
                >
                    <span class="small fw-bold text-secondary"
                        >What to say to Thais</span
                    >
                    <button
                        class="btn btn-sm btn-link p-0 text-decoration-none text-muted"
                        onclick={(e) =>
                            copyToClipboard(
                                e,
                                nationality == "khmer"
                                    ? post.expand.stance.kh_th
                                    : post.expand.stance.th_th,
                            )}>Copy</button
                    >
                </div>
                <div class="small">
                    {nationality == "khmer"
                        ? post.expand.stance.kh_th
                        : post.expand.stance.th_th}
                </div>
            </div>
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
        0%,
        100% {
            box-shadow: 0 0 0 0 rgba(220, 53, 69, 0.7);
        }
        50% {
            box-shadow: 0 0 0 10px rgba(220, 53, 69, 0);
        }
    }
</style>
