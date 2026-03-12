<script>
    import { pb, user, login } from "$lib/pocketbase";
    import { fade, fly } from "svelte/transition";
    import TwitterTextarea from "$lib/components/TwitterTextarea.svelte";

    export let data;
    let { posts, stances } = data;

    function updateCache() {
        localStorage.setItem("cachedReviews", JSON.stringify(posts));
        localStorage.setItem("cachedStances", JSON.stringify(stances));
    }

    // For inline stance creation
    let formId = "";
    let formKhKh = "";
    let formKhTh = "";
    let formThKh = "";
    let formThTh = "";

    async function submitStance() {
        if (!formId) return alert("Please provide a stance title");
        const stanceId = formId.toLowerCase().replace(/\s+/g, "_");
        const idPattern = /^[a-z0-9_]+$/;
        if (!idPattern.test(stanceId))
            return alert(
                "Stance title can only contain letters, numbers, and spaces.",
            );

        const newStance = await pb.collection("stance").create({
            id: stanceId,
            kh_kh: formKhKh,
            kh_th: formKhTh,
            th_kh: formThKh,
            th_th: formThTh,
            approved: true, // Auto approve since it's created by a reviewer
        });

        stances = [newStance, ...stances];
        updateCache();

        // the code down here doesnt work for some reason
        formId = stanceId;
        selectedStanceId = stanceId;
        selectedNeeds = getAvailableKeys(posts[0]).filter(
            (k) => !!newStance[k],
        );

        await handleAccept(posts[0]);

        window.location.reload();
    }

    // Simplified state for the CURRENT post (posts[0])
    let selectedStanceId = "";
    let selectedNeeds = [];
    let promote = false;
    let report = false;

    // Auto-reset or auto-initialize state when the current post changes
    $: if (posts[0]) {
        const p = posts[0];
        // Reset to defaults or presets from the post itself
        selectedStanceId = p.expand?.stance?.id;
        promote = p.promote;
        report = p.report;
    }

    function getAvailableKeys(post) {
        const sourceAudiences = post.expand?.source?.audiences || ["kh", "th"];
        const keys = [];
        // need to addres kh
        if (sourceAudiences.includes("kh")) keys.push("kh_kh", "th_kh");
        // need to address th
        if (sourceAudiences.includes("th")) keys.push("kh_th", "th_th");
        return keys;
    }

    async function handleAccept(post) {
        if (!selectedStanceId && !promote && !report)
            return alert("Please select a stance before accepting.");

        if (selectedNeeds.length === 0 && !promote && !report)
            return alert(
                "Please select at least one target audience connection in the preview.",
            );

        pb.collection("post").update(post.id, {
            approved: true,
            stance: selectedStanceId,
            needs: selectedNeeds,
            promote,
            report,
        });
        posts = posts.filter((p) => p.id !== post.id);
        updateCache();

        selectedNeeds = [];
        selectedStanceId = "";
        promote = false;
        report = false;
    }

    async function handleReject(post) {
        if (!confirm("Are you sure?")) return;
        await pb.collection("post").delete(post.id);
        posts = posts.filter((p) => p.id !== post.id);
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
            {@const post = posts[0]}
            <div
                in:fly={{ x: 300, duration: 400 }}
                out:fly={{ x: -300, duration: 400 }}
                class="active-card card card-body mb-3"
            >
                <p class="text-break mb-2">
                    {post.content}
                </p>
                {#if post.thumbnail}
                    <img
                        src={post.thumbnail}
                        alt="Full Preview"
                        class="rounded border shadow-sm"
                        style="max-width: 250px; height: auto;"
                    />
                {/if}

                <!-- Actions -->
                <div class="row g-2 align-items-center">
                    <div class="col input-group">
                        <select
                            placeholder="Select Stance"
                            class="form-select"
                            id="stance-{post.id}"
                            bind:value={selectedStanceId}
                            onchange={(e) => {
                                const s = stances.find(
                                    (st) => st.id === e.target.value,
                                );
                                selectedStanceId = s.id;
                                selectedNeeds = getAvailableKeys(post).filter(
                                    (k) => !!s[k],
                                );
                            }}
                        >
                            <option value="">Select Stance</option>
                            {#each stances as stance}
                                <option value={stance.id}
                                    >{stance.id.replace(/_/g, " ")}</option
                                >
                            {/each}
                        </select>
                        <button
                            class="btn btn-outline-dark"
                            data-bs-toggle="modal"
                            data-bs-target="#proposeStanceModal"
                            onclick={() => (posts[0] = post)}
                        >
                            + New Stance
                        </button>
                    </div>
                    <div
                        class="col-md-5 d-flex align-items-center h-100 justify-content-end gap-1"
                    >
                        <div class="d-flex flex-column me-2 align-items-start">
                            <label
                                class="form-check m-0 d-flex align-items-center gap-1"
                                style="cursor: pointer;"
                            >
                                <input
                                    type="checkbox"
                                    class="form-check-input"
                                    bind:checked={promote}
                                />
                                <span
                                    class="small fw-bold text-success"
                                    style="font-size: 0.7rem;">Promote</span
                                >
                            </label>
                            <label
                                class="form-check m-0 d-flex align-items-center gap-1"
                                style="cursor: pointer;"
                            >
                                <input
                                    type="checkbox"
                                    class="form-check-input"
                                    bind:checked={report}
                                />
                                <span
                                    class="small fw-bold text-danger"
                                    style="font-size: 0.7rem;">Report</span
                                >
                            </label>
                        </div>
                        <a
                            class="btn btn-primary px-3 shadow-sm fw-bold"
                            href={post.url}>↗️</a
                        >
                        <button
                            class="btn btn-danger px-3 shadow-sm fw-bold"
                            onclick={() => handleReject(post)}>x</button
                        >
                        <button
                            class="btn btn-success fw-bold px-3 shadow-sm"
                            onclick={() => handleAccept(post)}>✅</button
                        >
                        <button
                            class="btn btn-success fw-bold px-3 shadow-sm"
                            onclick={() =>
                                (posts = [
                                    ...posts.filter((p) => p.id != post.id),
                                    post,
                                ])}>defer</button
                        >
                    </div>
                </div>

                <!-- Selection Preview Details -->
                {#if selectedStanceId}
                    {@const stance = stances.find(
                        (s) => s.id === selectedStanceId,
                    )}
                    {#each getAvailableKeys(post) as key}
                        <label
                            class="form-check d-flex align-items-center m-0 mb-2"
                            style="cursor: pointer;"
                        >
                            <input
                                class="form-check-input m-0 flex-shrink-0"
                                style="cursor: pointer;"
                                type="checkbox"
                                checked={selectedNeeds.includes(key)}
                                onchange={(e) => {
                                    const set = new Set(selectedNeeds);
                                    e.target.checked
                                        ? set.add(key)
                                        : set.delete(key);
                                    selectedNeeds = Array.from(set);
                                }}
                            />
                            <span
                                class="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 ms-2 py-1"
                            >
                                {key.toUpperCase().replace("_", " → ")}
                            </span>
                        </label>
                        <div class="position-relative mt-1">
                            <TwitterTextarea
                                className="mt-1"
                                style="resize: none;"
                                rows={2}
                                placeholder="Add response for {key
                                    .toUpperCase()
                                    .replace('_', ' → ')}..."
                                bind:value={stance[key]}
                                onchange={async (e) => {
                                    const set = new Set(selectedNeeds);
                                    e.target.value.length > 0
                                        ? set.add(key)
                                        : set.delete(key);
                                    selectedNeeds = Array.from(set);
                                    await pb
                                        .collection("stance")
                                        .update(stance.id, {
                                            [key]: e.target.value,
                                        });
                                    updateCache();
                                }}
                            />
                            <div
                                class="form-text small mt-1 text-end"
                                class:text-danger={stance[key]?.length > 280}
                                class:fw-bold={stance[key]?.length > 280}
                            >
                                {(stance[key] || "").length} / 280
                            </div>
                        </div>
                    {/each}
                {/if}
            </div>
        {/key}
    {:else}
        <div class="text-center py-5" in:fade>
            <div class="display-1 mb-3">🎉</div>
            <h3 class="fw-bold">All Cleared!</h3>
            <p class="text-muted">No pending posts to review.</p>
        </div>
    {/if}
</div>

<!-- Propose Stance Modal -->
<div class="modal fade" id="proposeStanceModal" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered modal-content">
        <div class="modal-header bg-light">
            <h5 class="modal-title fw-bold">Create New Strategy 🧠</h5>
            <button class="btn-close" data-bs-dismiss="modal" aria-label="Close"
            ></button>
        </div>

        <div class="modal-body">
            <div class="mb-4">
                <input
                    type="text"
                    class="form-control"
                    bind:value={formId}
                    placeholder="stance title"
                    required
                />
            </div>

            <!-- Domestic -->
            <div class="col-md-6">
                <TwitterTextarea
                    bind:value={formKhKh}
                    rows={3}
                    placeholder="KH - KH"
                />
            </div>
            <div class="col-md-6">
                <TwitterTextarea
                    bind:value={formThTh}
                    rows={3}
                    placeholder="TH - TH"
                />
            </div>

            <!-- Cross-border -->
            <div class="col-md-6">
                <TwitterTextarea
                    bind:value={formKhTh}
                    rows={3}
                    placeholder="KH - TH"
                />
            </div>
            <div class="col-md-6">
                <TwitterTextarea
                    bind:value={formThKh}
                    rows={3}
                    placeholder="TH - KH"
                />
            </div>
        </div>

        <div class="modal-footer bg-light">
            <button
                class="btn btn-outline-secondary px-4"
                data-bs-dismiss="modal">Cancel</button
            >
            <button onclick={submitStance} class="btn btn-success px-4 fw-bold"
                >Create & Select 🚀</button
            >
        </div>
    </div>
</div>

<style>
    .card-stack-container {
        min-height: 400px;
        display: flex;
        justify-content: center;
        align-items: flex-start;
    }
    .active-card {
        width: 100%;
        filter: drop-shadow(0 10px 30px rgba(0, 0, 0, 0.1));
    }
</style>
