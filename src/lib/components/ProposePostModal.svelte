<script>
    import { pb } from "$lib/pocketbase";

    export let nationality;
    export let id = "modal";

    let currentStep = 1;
    let formTitle = "";
    let formUrl = "";
    let formIsKhmerOrigin;
    let formKhKh = "";
    let formKhTh = "";
    let formThKh = "";
    let formThTh = "";
    let formReport = false;
    let formPromote = false;
    let showOtherSide = false;

    export function reset() {
        currentStep = 1;
        formTitle = "";
        formUrl = "";
        formIsKhmerOrigin = undefined;
        formKhKh = "";
        formKhTh = "";
        formThKh = "";
        formThTh = "";
        formReport = false;
        formPromote = false;
        showOtherSide = false;
    }

    const form = document.querySelector("#postForm");

    function submitPost() {
        pb.collection("post")
            .create({
                url: formUrl,
                title: formTitle,
                report: formReport,
                promote: formPromote,
                kh_kh: formKhKh,
                kh_th: formKhTh,
                th_kh: formThKh,
                th_th: formThTh,
                khmer: formIsKhmerOrigin,
                targetTally: 50,
            })
            .then(() => {
                alert("Your post will be reviewed by our core team");
                reset();
            })
            .catch((err) => {
                if (err.message == "Failed to create record.")
                    alert("This post already exists");
                else alert(err.message);
            });
    }
</script>

<div class="modal fade" {id}>
    <div class="modal-dialog modal-content">
        <form id="postForm" on:submit|preventDefault>
            <div class="modal-header">
                <h5 class="modal-title">
                    Propose New Post <small class="text-muted ms-2 fs-6"
                        >Step {currentStep}/5</small
                    >
                </h5>
                <button
                    type="button"
                    class="btn-close"
                    data-bs-dismiss="modal"
                    aria-label="Close"
                ></button>
            </div>
            <div class="modal-body">
                <!-- Step 1: Title and URL -->
                {#if currentStep === 1}
                    <div class="mb-3">
                        <label for="title" class="form-label">Post Title</label>
                        <input
                            type="text"
                            class="form-control"
                            id="title"
                            bind:value={formTitle}
                            placeholder="e.g. 'Offensive comment on ...'"
                            required
                        />
                    </div>
                    <div class="mb-3">
                        <label for="url" class="form-label">Link to Post</label>
                        <input
                            type="text"
                            class="form-control"
                            id="url"
                            bind:value={formUrl}
                            placeholder="https://..."
                            required
                        />
                    </div>
                {/if}

                <!-- Step 2: Origin -->
                {#if currentStep === 2}
                    <div class="mb-3">
                        <label for="khmer" class="form-label"
                            >Where is this post / comment from?</label
                        >
                        <select
                            class="form-select"
                            id="khmer"
                            bind:value={formIsKhmerOrigin}
                            required
                        >
                            <option value={undefined} disabled selected
                                >Select Origin</option
                            >
                            <option value={false}>Thailand</option>
                            <option value={true}>Cambodia</option>
                        </select>
                    </div>
                {/if}

                <!-- Step 3: Same Side Response (Intra-group) -->
                {#if currentStep === 3}
                    <p class="mb-3">How should we respond to our own side?</p>
                    {#if nationality !== "thai" || showOtherSide}
                        <div class="mb-3">
                            <textarea
                                class="form-control"
                                id="kh_kh"
                                bind:value={formKhKh}
                                rows="3"
                                placeholder="What should our Cambodian member say to the Cambodian side?"
                            ></textarea>
                        </div>
                    {/if}
                    {#if nationality !== "khmer" || showOtherSide}
                        <div class="mb-3">
                            <textarea
                                class="form-control"
                                id="th_th"
                                bind:value={formThTh}
                                rows="3"
                                placeholder="What should our Thai member say to the Thai side?"
                            ></textarea>
                        </div>
                    {/if}
                {/if}

                <!-- Step 4: Other Side Response (Inter-group) -->
                {#if currentStep === 4}
                    <p class="mb-3">How should we respond to the other side?</p>
                    {#if nationality !== "thai" || showOtherSide}
                        <div class="mb-3">
                            <textarea
                                class="form-control"
                                id="kh_th"
                                bind:value={formKhTh}
                                rows="3"
                                placeholder="What should our Cambodian member say to the Thai side?"
                            ></textarea>
                        </div>
                    {/if}
                    {#if nationality !== "khmer" || showOtherSide}
                        <div class="mb-3">
                            <textarea
                                class="form-control"
                                id="th_kh"
                                bind:value={formThKh}
                                rows="3"
                                placeholder="What should our Thai member say to the Cambodian side?"
                            ></textarea>
                        </div>
                    {/if}
                {/if}

                <!-- Step 5: Report / Promote -->
                {#if currentStep === 5}
                    <div class="mb-3">
                        <p>Finally, does this post need special attention?</p>
                        <div class="form-check mb-2">
                            <input
                                class="form-check-input"
                                type="checkbox"
                                id="report"
                                bind:checked={formReport}
                            />
                            <label class="form-check-label" for="report">
                                Report (It violates platform rules)
                            </label>
                        </div>
                        <div class="form-check">
                            <input
                                class="form-check-input"
                                type="checkbox"
                                id="promote"
                                bind:checked={formPromote}
                            />
                            <label class="form-check-label" for="promote">
                                Promote (It needs more visibility/support)
                            </label>
                        </div>
                    </div>
                {/if}

                {#if currentStep > 2 && nationality}
                    <div class="mt-3 text-end">
                        <button
                            type="button"
                            class="btn btn-sm btn-link text-decoration-none"
                            on:click={() => (showOtherSide = !showOtherSide)}
                        >
                            {nationality == "thai"
                                ? "what should our Cambodian member say?"
                                : "what should our Thai member say?"}
                        </button>
                    </div>
                {/if}
            </div>
            <div class="modal-footer justify-content-between">
                <div>
                    {#if currentStep > 1}
                        <button
                            type="button"
                            class="btn btn-outline-secondary"
                            on:click={() => currentStep--}
                        >
                            Back
                        </button>
                    {/if}
                </div>

                <div>
                    {#if currentStep < 5}
                        <button
                            type="button"
                            class="btn btn-primary"
                            on:click={(e) => {
                                if (form.reportValidity()) currentStep++;
                            }}
                        >
                            Next
                        </button>
                    {:else}
                        <button
                            type="button"
                            class="btn btn-success"
                            data-bs-dismiss="modal"
                            on:click={submitPost}
                        >
                            Submit
                        </button>
                    {/if}
                </div>
            </div>
        </form>
    </div>
</div>
