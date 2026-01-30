<script>
    import { fade, fly } from "svelte/transition";
    import { pb } from "$lib/pocketbase";
    import { Modal } from "bootstrap";

    export let data;
    const { sources } = data;

    let formUrl = "";
    let formTitle = "";
    let formIsKhmer = true;
    let formIsMature = false;

    function resetForm() {
        formUrl = "";
        formTitle = "";
        formIsKhmer = true;
        formIsMature = false;
    }

    async function submitSource(e) {
        e.preventDefault();
        if (!formUrl) return alert("Please provide a source URL");

        try {
            await pb.collection("source").create({
                url: formUrl,
                title: formTitle,
                khmer: formIsKhmer,
                mature: formIsMature,
            });

            alert("Your source proposal has been submitted for review.");
            const modalEl = document.getElementById("proposeSourceModal");
            const modal = Modal.getInstance(modalEl);
            modal.hide();
            resetForm();
        } catch (err) {
            alert(err.message);
        }
    }

    const getIcon = (url) => {
        if (url.includes("facebook.com")) return "fab fa-facebook text-primary";
        if (url.includes("x.com") || url.includes("twitter.com"))
            return "fab fa-x-twitter text-dark";
        if (url.includes("instagram.com"))
            return "fab fa-instagram text-danger";
        if (url.includes("tiktok.com")) return "fab fa-tiktok text-dark";
        if (url.includes("youtube.com") || url.includes("youtu.be"))
            return "fab fa-youtube text-danger";
        return "fas fa-globe text-secondary";
    };
</script>

<div class="row">
    <div class="col-lg-8 offset-lg-2">
        <div
            class="d-flex justify-content-between align-items-end mb-4 border-bottom pb-3"
        >
            <div>
                <h2 class="fw-bold mb-0">Intel Sources 📡</h2>
                <p class="text-muted mt-1 mb-0">
                    Monitoring key channels for potential misinformation.
                </p>
            </div>
            <button
                class="btn btn-dark shadow-sm"
                data-bs-toggle="modal"
                data-bs-target="#proposeSourceModal"
            >
                + Propose Source
            </button>
        </div>

        <div class="row g-3">
            {#each sources as source, i}
                <div
                    class="col-12"
                    in:fly={{ y: 20, duration: 400, delay: i * 50 }}
                >
                    <div
                        class="card border-0 shadow-sm hover-shadow transition"
                    >
                        <div
                            class="card-body d-flex align-items-center justify-content-between p-3"
                        >
                            <div class="d-flex align-items-center gap-3">
                                <div
                                    class="bg-light rounded-circle d-flex align-items-center justify-content-center"
                                    style="width: 45px; height: 45px;"
                                >
                                    <i
                                        class={getIcon(source.url)}
                                        style="font-size: 1.2rem;"
                                    ></i>
                                </div>
                                <div>
                                    <h6
                                        class="mb-0 text-truncate"
                                        style="max-width: 300px;"
                                    >
                                        {source.title}
                                    </h6>
                                </div>
                            </div>
                            <div class="d-flex gap-2 align-items-center">
                                <span class="badge bg-info text-dark"
                                    >{source.khmer
                                        ? "Khmer Area"
                                        : "Thai Area"}</span
                                >
                                {#if source.mature}
                                    <span class="badge bg-danger">Mature</span>
                                {/if}
                                <a
                                    href={source.url}
                                    target="_blank"
                                    class="btn btn-sm btn-outline-dark rounded-pill px-3"
                                >
                                    Visit <i
                                        class="fas fa-external-link-alt ms-1 small"
                                    ></i>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            {/each}
        </div>

        {#if sources.length === 0}
            <div class="text-center py-5 text-muted">
                <p>No active sources being monitored.</p>
            </div>
        {/if}
    </div>
</div>

<!-- Propose Source Modal -->
<div class="modal fade" id="proposeSourceModal">
    <div class="modal-dialog modal-dialog-centered">
        <form class="modal-content border-0 shadow" onsubmit={submitSource}>
            <div class="modal-header bg-light">
                <h5 class="modal-title fw-bold">Propose Intel Source 📡</h5>
                <button
                    type="button"
                    class="btn-close"
                    data-bs-dismiss="modal"
                    aria-label="Close"
                ></button>
            </div>
            <div class="modal-body">
                <div class="mb-3">
                    <label for="sourceUrl" class="form-label fw-bold"
                        >Source URL</label
                    >
                    <input
                        type="url"
                        class="form-control"
                        id="sourceUrl"
                        bind:value={formUrl}
                        placeholder="https://facebook.com/..."
                        required
                    />
                </div>
                <div class="mb-3">
                    <label for="sourceTitle" class="form-label fw-bold"
                        >Source Title</label
                    >
                    <input
                        type="text"
                        class="form-control"
                        id="sourceTitle"
                        bind:value={formTitle}
                        required
                    />
                </div>
                <div class="row">
                    <div class="col-6">
                        <div class="form-check form-switch mb-3">
                            <input
                                class="form-check-input"
                                type="checkbox"
                                id="isKhmer"
                                bind:checked={formIsKhmer}
                            />
                            <label class="form-check-label" for="isKhmer"
                                >Khmer Area</label
                            >
                        </div>
                    </div>
                    <div class="col-6">
                        <div class="form-check form-switch mb-3">
                            <input
                                class="form-check-input"
                                type="checkbox"
                                id="isMature"
                                bind:checked={formIsMature}
                            />
                            <label class="form-check-label" for="isMature"
                                >Mature Content</label
                            >
                        </div>
                    </div>
                </div>
            </div>
            <div class="modal-footer bg-light">
                <button
                    type="button"
                    class="btn btn-outline-secondary"
                    data-bs-dismiss="modal">Cancel</button
                >
                <button type="submit" class="btn btn-primary px-4 fw-bold"
                    >Submit Proposal</button
                >
            </div>
        </form>
    </div>
</div>

<style>
    .hover-shadow:hover {
        transform: translateY(-2px);
        box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.1) !important;
    }
    .transition {
        transition: all 0.3s ease;
    }
</style>
