<script>
    import { fly } from "svelte/transition";
    import { pb } from "$lib/pocketbase";
    import { Modal } from "bootstrap";
    import StanceCard from "$lib/components/StanceCard.svelte";
    export let data;
    $: ({ stances = [] } = data || {});

    // Propose Stance Modal
    let formId = "";
    let formKhKh = "";
    let formKhTh = "";
    let formThKh = "";
    let formThTh = "";

    function resetForm() {
        formId = "";
        formKhKh = "";
        formKhTh = "";
        formThKh = "";
        formThTh = "";
    }

    async function submitStance() {
        if (!formId) return alert("Please provide a stance title");

        // Convert to valid ID format
        const stanceId = formId.toLowerCase().replace(/\s+/g, "_");

        // Validate against the regex pattern
        const idPattern = /^[a-z0-9_]+$/;
        if (!idPattern.test(stanceId))
            return alert(
                "Stance title can only contain letters, numbers, and spaces. Special characters are not allowed.",
            );

        await pb
            .collection("stance")
            .create({
                id: stanceId,
                kh_kh: formKhKh,
                kh_th: formKhTh,
                th_kh: formThKh,
                th_th: formThTh,
                date: new Date().toISOString(),
            })
            .catch((err) => {
                if (err.message == "Failed to create record.")
                    alert("This stance already exists");
                else alert(err.message);
            });

        alert("Your stance proposal will be reviewed by the core team");
        const modalEl = document.getElementById("proposeStanceModal");
        const modal = Modal.getInstance(modalEl);
        modal.hide();
        resetForm();
    }
</script>

<div class="row">
    <div class="col-lg-8 offset-lg-2">
        <div
            class="d-flex justify-content-between align-items-end mb-4 border-bottom pb-3"
        >
            <div>
                <h2 class="fw-bold mb-0">Response Strategies 🧠</h2>
                <p class="text-muted mt-1 mb-0">
                    Pre-approved diplomatic stances for various scenarios.
                </p>
            </div>
            <button
                class="btn btn-dark shadow-sm"
                data-bs-toggle="modal"
                data-bs-target="#proposeStanceModal"
            >
                + New Strategy
            </button>
        </div>

        <div class="row g-4">
            {#each stances as stance, i}
                <div
                    class="col-12"
                    in:fly={{ y: 20, duration: 400, delay: i * 50 }}
                >
                    <StanceCard {stance} />
                </div>
            {/each}
        </div>

        {#if stances.length === 0}
            <div class="text-center py-5 text-muted">
                <p>No response strategies available yet.</p>
            </div>
        {/if}
    </div>
</div>

<!-- Propose Stance Modal -->
<div class="modal fade" id="proposeStanceModal" tabindex="-1">
    <div class="modal-dialog modal-lg modal-dialog-centered">
        <form
            class="modal-content border-0 shadow"
            onsubmit={(e) => {
                e.preventDefault();
                submitStance();
            }}
        >
            <div class="modal-header bg-light">
                <h5 class="modal-title fw-bold">Propose New Strategy 🧠</h5>
                <button
                    class="btn-close"
                    data-bs-dismiss="modal"
                    aria-label="Close"
                ></button>
            </div>

            <div class="modal-body">
                <div class="mb-4">
                    <label for="stanceId" class="form-label fw-bold"
                        >Strategy Name</label
                    >
                    <input
                        type="text"
                        class="form-control"
                        id="stanceId"
                        bind:value={formId}
                        placeholder="e.g., border dispute response"
                        required
                    />
                </div>

                <div class="row g-3">
                    <div class="col-12 text-muted small fst-italic mb-2">
                        Draft the diplomatic responses for this scenario.
                    </div>

                    <!-- Domestic -->
                    <div class="col-md-6">
                        <label for="kh_kh" class="form-label small fw-bold">
                            🇰🇭 Cambodian → Cambodian
                        </label>
                        <textarea
                            class="form-control"
                            id="kh_kh"
                            bind:value={formKhKh}
                            rows="3"
                            placeholder="Internal message..."
                        ></textarea>
                    </div>
                    <div class="col-md-6">
                        <label for="th_th" class="form-label small fw-bold">
                            🇹🇭 Thai → Thai
                        </label>
                        <textarea
                            class="form-control"
                            id="th_th"
                            bind:value={formThTh}
                            rows="3"
                            placeholder="Internal message..."
                        ></textarea>
                    </div>

                    <!-- Cross-border -->
                    <div class="col-md-6">
                        <label
                            for="kh_th"
                            class="form-label small fw-bold text-primary"
                        >
                            🇰🇭 Cambodian → Thai
                        </label>
                        <textarea
                            class="form-control"
                            id="kh_th"
                            bind:value={formKhTh}
                            rows="3"
                            placeholder="Diplomatic response..."
                        ></textarea>
                    </div>
                    <div class="col-md-6">
                        <label
                            for="th_kh"
                            class="form-label small fw-bold text-primary"
                        >
                            🇹🇭 Thai → Cambodian
                        </label>
                        <textarea
                            class="form-control"
                            id="th_kh"
                            bind:value={formThKh}
                            rows="3"
                            placeholder="Diplomatic response..."
                        ></textarea>
                    </div>
                </div>
            </div>

            <div class="modal-footer bg-light">
                <button
                    type="button"
                    class="btn btn-outline-secondary px-4"
                    data-bs-dismiss="modal">Cancel</button
                >
                <button type="submit" class="btn btn-success px-4 fw-bold"
                    >Submit Proposal 🚀</button
                >
            </div>
        </form>
    </div>
</div>
