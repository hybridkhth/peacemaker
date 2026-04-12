<script>
    import { fly } from "svelte/transition";
    import TwitterTextarea from "$lib/components/TwitterTextarea.svelte";
    import { pb } from "$lib/pocketbase";

    let {
        post,
        stances = $bindable(),
        updateCache,
        onAccept,
        onReject,
        onDefer,
    } = $props();

    // Local state for the current card
    let selectedStanceId = $state(post.stance);
    let selectedNeeds = $state(post.needs);
    let promote = $state(post.promote);
    let report = $state(post.report);

    // Modal state
    let formId = $state("");
    let formKhKh = $state("");
    let formKhTh = $state("");
    let formThKh = $state("");
    let formThTh = $state("");

    function getAvailableKeys(post) {
        const sourceAudiences = post.expand?.source?.audiences;
        const keys = [];
        if (sourceAudiences.includes("kh")) keys.push("kh_kh", "th_kh");
        if (sourceAudiences.includes("th")) keys.push("kh_th", "th_th");
        return keys;
    }

    async function handleAcceptLocal() {
        if (!selectedStanceId && !promote && !report)
            return alert("Please select a stance before accepting.");

        if (selectedNeeds.length === 0 && !promote && !report)
            return alert(
                "Please select at least one target audience connection in the preview.",
            );

        await pb.collection("post").update(post.id, {
            approved: true,
            stance: selectedStanceId,
            needs: $state.snapshot(selectedNeeds),
            promote,
            report,
        });

        onAccept({
            post,
            needs: $state.snapshot(selectedNeeds),
            stanceId: selectedStanceId,
            promote,
            report,
        });
    }

    async function handleRejectLocal() {
        if (confirm("Are you sure?"))
            pb.collection("post")
                .delete(post.id)
                .then(() => onReject(post));
    }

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
            approved: true,
        });

        stances = [newStance, ...stances];
        updateCache();

        selectedStanceId = stanceId;
        selectedNeeds = getAvailableKeys(post).filter((k) => !!newStance[k]);

        await handleAcceptLocal();
        // cuz we cant seem to programatically close the modal for some reason
        window.location.reload();
    }

    function handleKeydown(e) {
        if (e.key === "Enter") {
            // Ignore shortcut if typing in form elements or clicking buttons/links
            if (
                ["INPUT", "TEXTAREA", "SELECT", "BUTTON", "A"].includes(
                    e.target.tagName,
                )
            )
                return;

            if (!selectedStanceId && !promote && !report) {
                handleRejectLocal();
            } else {
                handleAcceptLocal();
            }
        }
    }
</script>

<svelte:window onkeydown={handleKeydown} />

<div
    in:fly={{ x: 300, duration: 400 }}
    out:fly={{ x: -300, duration: 400 }}
    class="active-card card card-body mb-3 shadow-sm border-0"
>
    <div class="d-flex gap-2 mt-2">
        <span class="badge bg-danger shadow-sm"
            >source: {post.expand.source.name ||
                post.expand.source.id.replace("_", " ")}</span
        >
        <span class="badge bg-danger shadow-sm"
            >side: {post.expand.source.khmer ? "kh" : "th"}</span
        >
        <span class="badge bg-success shadow-sm"
            >audiences: {post.expand.source?.audiences.join(", ")}</span
        >
    </div>
    <!-- Post content -->
    <p class="text-break mb-2">
        {post.content}
    </p>
    {#if post.thumbnail}
        <img
            src={post.thumbnail}
            alt="Full Preview"
            class="rounded border shadow-sm mb-3"
            style="max-width: 250px; height: auto;"
        />
    {/if}

    <!-- Actions -->
    <div class="row g-2 align-items-center">
        <div class="col input-group">
            <select
                class="form-select"
                id="stance-{post.id}"
                bind:value={selectedStanceId}
                onchange={(e) => {
                    const s = stances.find((st) => st.id === e.target.value);
                    if (!s) return;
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
                data-bs-target="#proposeStanceModal-{post.id}"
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
            <a class="btn btn-primary" href={post.url} target="_blank">↗️</a>
            <button class="btn btn-danger" onclick={handleRejectLocal}>x</button
            >
            <button
                hidden={!selectedStanceId && !promote && !report}
                class="btn btn-success"
                onclick={handleAcceptLocal}>✅</button
            >
            <button
                class="btn btn-outline-secondary"
                onclick={() => onDefer(post)}
            >
                defer
            </button>
        </div>
    </div>

    <!-- Selection Preview Details -->
    {#if selectedStanceId}
        {@const stance = stances.find((s) => s.id === selectedStanceId)}
        <div class="mt-3">
            {#each getAvailableKeys(post) as key}
                <div class="mb-3">
                    <label
                        class="form-check d-flex align-items-center m-0 mb-1"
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
                    <div class="position-relative">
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
                </div>
            {/each}
        </div>
    {/if}
</div>

<!-- Propose Stance Modal -->
<div class="modal fade" id="proposeStanceModal-{post.id}" tabindex="-1">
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

            <div class="row g-3">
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
    .active-card {
        width: 100%;
        filter: drop-shadow(0 10px 30px rgba(0, 0, 0, 0.1));
    }
</style>
