<script>
    import { scale, fade } from "svelte/transition";
    import { createEventDispatcher } from "svelte";
    export let post;
    export let nationality;

    const isX = post.url.includes("x.com");

    const truncateForX = (text) => {
        if (!text || text.length <= 280) return text;
        const sliced = text.slice(0, 280);
        const lastPeriod = sliced.lastIndexOf(".");
        return lastPeriod > 0 ? sliced.slice(0, lastPeriod + 1) : sliced;
    };

    let toKh = post.expand.stance[nationality + "_kh"];
    let toTh = post.expand.stance[nationality + "_th"];
    let xURL;
    if (post.needs?.includes(nationality + "_kh"))
        if (isX && post.expand.stance[nationality + "_kh_x"])
            toKh = post.expand.stance[nationality + "_kh_x"];
        else if (isX && !post.expand.stance[nationality + "_kh_x"])
            toKh = truncateForX(post.expand.stance[nationality + "_kh"]);
    if (post.needs?.includes(nationality + "_th"))
        if (isX && post.expand.stance[nationality + "_th_x"])
            toTh = post.expand.stance[nationality + "_th_x"];
        else if (isX && !post.expand.stance[nationality + "_th_x"])
            toTh = truncateForX(post.expand.stance[nationality + "_th"]);
    if (isX) {
        // construct the url so that it's already pasted
        const postId = new URL(post.url).pathname.split("/").pop();
        xURL = `https://x.com/intent/post?in_reply_to=${postId}&text=${encodeURIComponent(toKh || toTh)}`;
    }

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
                    href={xURL || post.url}
                    class="btn-link {post.priority
                        ? 'text-danger fw-bold'
                        : ''} fs-4"
                    target="_blank"
                >
                    {post.expand.stance.id.replace(/_/g, " ")}
                </a>
                <div class="d-flex gap-2 mt-2">
                    {#if post.report}
                        <span class="badge bg-danger shadow-sm">Report</span>
                    {/if}
                    {#if post.promote}
                        <span class="badge bg-success shadow-sm">Promote</span>
                    {/if}
                    {#if nationality == "kh" && post.expand.stance.needVPN}
                        <span class="badge bg-danger shadow-sm">need VPN</span>
                    {/if}
                </div>
            </div>
            <button
                class="btn {post.priority
                    ? 'btn-danger pulse-urgent'
                    : 'btn-success'} btn-lg pulse-btn fw-bold px-4 rounded-pill"
                onclick={() => dispatch("done")}
            >
                done
            </button>
        </div>

        <!-- Progress Section -->
        <div class="mb-4">
            <div class="d-flex justify-content-between small mb-1 fw-bold">
                <span class="text-secondary">Progress</span>
                <span class="text-primary"
                    >{post.currentTally} / {post.targetTally}</span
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
                        (post.currentTally / post.targetTally) * 100,
                    )}%"
                    aria-valuenow={post.currentTally}
                    aria-valuemin="0"
                    aria-valuemax={post.targetTally}
                ></div>
            </div>
        </div>

        <div class="flex-grow-1 overflow-auto pe-1" style="max-height: 50vh;">
            {#if post.report && !toKh && !toTh}
                <div class="p-3 bg-light rounded border position-relative mb-3">
                    <div
                        class="d-flex justify-content-between align-items-start mb-2"
                    >
                        <span class="small fw-bold text-secondary">Report</span>
                        <button
                            class="btn btn-sm btn-link p-0 text-decoration-none text-muted"
                            onclick={(e) => copyToClipboard(e, post.content)}
                            >Copy</button
                        >
                    </div>
                    <div class="small">
                        As a {nationality == "kh" ? "Cambodian" : "Thai"}, I
                        think this is very immature. I don't support this.
                    </div>
                </div>
            {/if}
            {#if post.promote && !toKh && !toTh}
                <div class="p-3 bg-light rounded border position-relative mb-3">
                    <div
                        class="d-flex justify-content-between align-items-start mb-2"
                    >
                        <span class="small fw-bold text-secondary">Promote</span
                        >
                        <button
                            class="btn btn-sm btn-link p-0 text-decoration-none text-muted"
                            onclick={(e) => copyToClipboard(e, post.content)}
                            >Copy</button
                        >
                    </div>
                    <div class="small">
                        As a {nationality == "kh" ? "Cambodian" : "Thai"}, I
                        support this. It is very mature.
                    </div>
                </div>
            {/if}
            {#if toKh}
                <div class="p-3 bg-light rounded border position-relative mb-3">
                    <div
                        class="d-flex justify-content-between align-items-start mb-2"
                    >
                        <span class="small fw-bold text-secondary"
                            >What to say to Cambodians</span
                        >
                        <button
                            class="btn btn-sm btn-link p-0 text-decoration-none text-muted"
                            onclick={(e) => copyToClipboard(e, toKh)}
                            >Copy</button
                        >
                    </div>
                    <div class="small">
                        {toKh}
                    </div>
                </div>
            {/if}
            {#if toTh}
                <div class="p-3 bg-light rounded border position-relative mb-3">
                    <div
                        class="d-flex justify-content-between align-items-start mb-2"
                    >
                        <span class="small fw-bold text-secondary"
                            >What to say to Thais</span
                        >
                        <button
                            class="btn btn-sm btn-link p-0 text-decoration-none text-muted"
                            onclick={(e) => copyToClipboard(e, toTh)}
                            >Copy</button
                        >
                    </div>
                    <div class="small">
                        {toTh}
                    </div>
                </div>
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
        0%,
        100% {
            box-shadow: 0 0 0 0 rgba(220, 53, 69, 0.7);
        }
        50% {
            box-shadow: 0 0 0 10px rgba(220, 53, 69, 0);
        }
    }
</style>
