<script>
    import pb from "$lib/pocketbase";
    import WelcomeScreen from "$lib/components/WelcomeScreen.svelte";
    import { fade, fly, scale } from "svelte/transition";

    export let data;
    let posts = data.posts;
    let successfulPosts = data.successfulPosts;

    let showWelcomeScreen = !localStorage.getItem("welcomeAlreadyShown");
    localStorage.setItem("welcomeAlreadyShown", "1");

    let completedPosts = JSON.parse(
        localStorage.getItem("completedPosts") || "[]",
    );

    // Overlay Logic
    let showCounterOverlay = false;
    let overlayTally = 0;

    function triggerCounterAnimation(currentTally) {
        overlayTally ??= 0;
        showCounterOverlay = true;
        // Wait for zoom in, then increment
        setTimeout(() => overlayTally++, 600);
        // Hide after user registers the change
        setTimeout(() => (showCounterOverlay = false), 2000);
    }

    // Calculate User Stats
    $: totalContributions = completedPosts.length;

    function getProgressColor(current, target) {
        const percentage = (current / target) * 100;
        if (percentage < 33) return "bg-secondary";
        if (percentage < 66) return "bg-primary";
        return "bg-success";
    }
</script>

{#if showWelcomeScreen}
    <WelcomeScreen on:complete={() => (showWelcomeScreen = false)} />
{:else}
    <div class="row">
        <!-- Main Content: Active Assignments -->
        <div class="col-lg-8">
            <div class="d-flex justify-content-between align-items-center mb-4">
                <button
                    class="btn btn-dark"
                    data-bs-toggle="modal"
                    data-bs-target="#modal"
                >
                    Propose New Post
                </button>
            </div>

            {#each posts as post (post.id)}
                <div class="card mb-3 shadow-sm border-0" out:fade>
                    <div class="card-body pt-4">
                        <div class="d-flex gap-4 align-items-start mb-4">
                            <!-- Left: Content -->
                            <div class="flex-grow-1 overflow-hidden">
                                {#if post.khStatement}
                                    <div
                                        class="p-3 bg-light rounded border position-relative mb-3"
                                    >
                                        <div
                                            class="d-flex justify-content-between align-items-start mb-2"
                                        >
                                            <span
                                                class="small fw-bold text-secondary"
                                            >
                                                <img
                                                    src="kh_flag.png"
                                                    alt="Khmer Flag"
                                                    style="width: 40px;"
                                                />
                                                Khmer Statement:
                                            </span>
                                            <button
                                                class="btn btn-sm btn-link p-0 text-decoration-none text-muted"
                                                onclick={(e) =>
                                                    navigator.clipboard
                                                        .writeText(
                                                            post.khStatement,
                                                        )
                                                        .then(() => {
                                                            const btn =
                                                                e.target;
                                                            btn.innerText =
                                                                "Copied";
                                                            setTimeout(
                                                                () =>
                                                                    (btn.innerText =
                                                                        "Copy"),
                                                                2000,
                                                            );
                                                        })}
                                            >
                                                Copy
                                            </button>
                                        </div>
                                        <div>
                                            {post.khStatement}
                                        </div>
                                    </div>
                                {/if}
                                {#if post.thStatement}
                                    <div
                                        class="p-3 bg-light rounded border position-relative"
                                    >
                                        <div
                                            class="d-flex justify-content-between align-items-start mb-2"
                                        >
                                            <span
                                                class="small fw-bold text-secondary"
                                            >
                                                <img
                                                    src="th_flag.png"
                                                    alt="Thai Flag"
                                                    style="width: 40px;"
                                                />
                                                Thai Statement:
                                            </span>
                                            <button
                                                class="btn btn-sm btn-link p-0 text-decoration-none text-muted"
                                                onclick={(e) =>
                                                    navigator.clipboard
                                                        .writeText(
                                                            post.thStatement,
                                                        )
                                                        .then(() => {
                                                            const btn =
                                                                e.target;
                                                            btn.innerText =
                                                                "Copied";
                                                            setTimeout(
                                                                () =>
                                                                    (btn.innerText =
                                                                        "Copy"),
                                                                2000,
                                                            );
                                                        })}
                                            >
                                                Copy
                                            </button>
                                        </div>
                                        <div>
                                            {post.thStatement}
                                        </div>
                                    </div>
                                {/if}
                            </div>

                            <!-- Right: Buttons -->
                            <div
                                class="d-flex flex-column gap-2"
                                style="min-width: 140px;"
                            >
                                <a
                                    href={post.url}
                                    target="_blank"
                                    class="btn btn-outline-dark w-100"
                                >
                                    {#if post.promote}
                                        Promote
                                    {:else if post.report}
                                        Report
                                    {:else}
                                        Go to Post
                                    {/if}
                                    <span class="ms-1">↗</span>
                                </a>
                                <button
                                    class="btn btn-success w-100 pulse-btn"
                                    onclick={(e) => {
                                        if (!window.confirm("Done?")) return;

                                        // Trigger Animation
                                        triggerCounterAnimation(
                                            post.currentTally,
                                        );

                                        // Create ripple/pulse effect visually if needed, but handled by logic below
                                        pb.send(`/done/${post.id}`, {
                                            method: "POST",
                                        }).then(() => {
                                            // Optimistic update
                                            completedPosts = [
                                                ...completedPosts,
                                                post.id,
                                            ];
                                            localStorage.setItem(
                                                "completedPosts",
                                                JSON.stringify(completedPosts),
                                            );
                                            // Remove from view
                                            posts = posts.filter(
                                                (p) => p.id !== post.id,
                                            );
                                        });
                                    }}
                                >
                                    Mark Done
                                </button>
                            </div>
                        </div>

                        <!-- Mission Progress -->
                        <div>
                            <div
                                class="d-flex justify-content-between text-muted small mb-2"
                            >
                                <span>Mission Progress</span>
                                <span class="fw-bold"
                                    >{post.currentTally ||
                                        0}/{post.targetTally || 50} Actions</span
                                >
                            </div>
                            <div class="progress" style="height: 10px;">
                                <div
                                    class="progress-bar {getProgressColor(
                                        post.currentTally || 0,
                                        post.targetTally || 50,
                                    )} progress-bar-striped progress-bar-animated"
                                    role="progressbar"
                                    style="width: {Math.min(
                                        100,
                                        ((post.currentTally || 0) /
                                            (post.targetTally || 50)) *
                                            100,
                                    )}%"
                                    aria-valuenow={post.currentTally || 0}
                                    aria-valuemin="0"
                                    aria-valuemax={post.targetTally || 50}
                                ></div>
                            </div>
                        </div>
                    </div>
                </div>
            {/each}

            {#if posts.length === 0}
                <div class="text-center py-5 text-muted">
                    <p>No active assignments at the moment. Good job!</p>
                </div>
            {/if}
        </div>

        <!-- Sidebar: User Stats & History -->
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
                            <div
                                class="text-truncate"
                                style="max-width: 200px;"
                            >
                                <a href={post.url} class="d-block text-muted"
                                    >{post.url}</a
                                >
                                <small class="d-block text-success"
                                    >{post.targetTally} people {post.report
                                        ? "reported"
                                        : "commented"}!</small
                                >
                            </div>
                            <span class="badge bg-success rounded-pill"
                                >Resolved</span
                            >
                        </li>
                    {/each}
                    {#if successfulPosts.length === 0}
                        <li
                            class="list-group-item text-muted small text-center"
                        >
                            No resolved cases yet.
                        </li>
                    {/if}
                </ul>
            </div>
        </div>
    </div>
{/if}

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

<!-- Modal -->
<div class="modal fade" id="modal">
    <div class="modal-dialog modal-content">
        <form
            onsubmit={(e) => {
                e.preventDefault();
                const form = e.target;
                pb.collection("post")
                    .create({
                        url: form.url.value,
                        thStatement: form.thStatement.value,
                        khStatement: form.khStatement.value,
                        report: form.report.checked,
                        promote: form.promote.checked,
                        khmer: form.khmer.value,
                        targetTally: 50,
                    })
                    .then(() =>
                        alert("Your post will be reviewed by our core team"),
                    )
                    .catch((err) => {
                        if (err.message == "Failed to create record.")
                            alert("This post already exists");
                        else alert(err.message);
                    });
            }}
        >
            <div class="modal-body">
                <div class="mb-3">
                    <input
                        type="text"
                        class="form-control"
                        name="url"
                        placeholder="https://..."
                        required
                    />
                </div>
                <div class="mb-3">
                    <textarea
                        class="form-control"
                        name="khStatement"
                        id="khStatement"
                        rows="3"
                        placeholder="What should a mature Cambodian say?"
                    ></textarea>
                </div>
                <div class="mb-3">
                    <textarea
                        class="form-control"
                        name="thStatement"
                        id="thStatement"
                        rows="3"
                        placeholder="What should a mature Thai say?"
                    ></textarea>
                </div>
                <div class="row">
                    <div class="col-6">
                        <select
                            class="form-select"
                            id="khmer"
                            name="khmer"
                            required
                        >
                            <option value={false} disabled selected
                                >origin</option
                            >
                            <option value={false}>Thailand</option>
                            <option value={true}>Cambodia</option>
                        </select>
                    </div>
                    <div class="col-6">
                        <input
                            class="form-check-input"
                            type="checkbox"
                            name="report"
                            id="report"
                        />
                        <label class="form-check-label" for="report">
                            need to report?
                        </label>
                        <br />
                        <input
                            class="form-check-input"
                            type="checkbox"
                            name="promote"
                            id="promote"
                        />
                        <label class="form-check-label" for="promote">
                            need to promote?
                        </label>
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button data-bs-dismiss="modal" class="btn btn-secondary">
                    Close
                </button>
                <button
                    type="submit"
                    data-bs-dismiss="modal"
                    class="btn btn-primary"
                >
                    Submit
                </button>
            </div>
        </form>
    </div>
</div>

<style>
    .pulse-btn:active {
        transform: scale(0.95);
    }
    .check-anim {
        animation: check-pop 0.3s ease-out;
    }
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
