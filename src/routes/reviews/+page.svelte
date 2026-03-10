<script>
    import { pb, user, login } from "$lib/pocketbase";
    import { fade, fly } from "svelte/transition";
    import TwitterTextarea from "$lib/components/TwitterTextarea.svelte";

    export let data;
    let { posts, stances } = data;

    function updateCache() {
        console.log(posts);
        localStorage.setItem("cachedReviews", JSON.stringify(posts));
        localStorage.setItem("cachedStances", JSON.stringify(stances));
    }

    // For inline stance creation
    let formId = "";
    let formKhKh = "";
    let formKhTh = "";
    let formThKh = "";
    let formThTh = "";
    let activePostForStance = null; // Store which post triggered the "Create Stance"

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

        formId = stanceId;
        selectedStances[activePostForStance.id] = stanceId;
        selectedNeeds[activePostForStance.id] = [
            "kh_kh",
            "kh_th",
            "th_kh",
            "th_th",
        ].filter((k) => !!newStance[k]);
        selectedNeeds = { ...selectedNeeds };
        await handleAccept(activePostForStance);

        window.location.reload();
    }

    // Keep track of selected stance and needs for each post
    let selectedStances = {};
    let selectedNeeds = {};
    let promotions = {};
    let reports = {};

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
        const stanceId = selectedStances[post.id];
        if (!stanceId) return alert("Please select a stance before accepting.");

        const needs = selectedNeeds[post.id] || [];
        if (needs.length === 0)
            return alert(
                "Please select at least one target audience connection in the preview.",
            );

        await pb.collection("post").update(post.id, {
            approved: true,
            stance: stanceId,
            needs,
            promote: promotions[post.id] || false,
            report: reports[post.id] || false,
        });
        posts = posts.filter((p) => p.id !== post.id);
        updateCache();
        const approvedPosts =
            JSON.parse(localStorage.getItem("cachedPosts")) || [];
        approvedPosts.push({
            ...post,
            needs,
            promote: promotions[post.id] || false,
            report: reports[post.id] || false,
            expand: { stance: stances.find((s) => s.id === stanceId) },
        });
        localStorage.setItem("cachedPosts", JSON.stringify(approvedPosts));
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
    {#key posts[0].id}
        {@const post = posts[0]}
        <div
            in:fly={{ x: 300, duration: 400 }}
            out:fly={{ x: -300, duration: 400 }}
            class="active-card"
        >
            <div class="card card-body mb-3">
                <!-- Post Info -->
                <details>
                    <summary
                        class="d-flex align-items-center"
                        style="cursor: pointer;"
                    >
                        <span class="text-break">
                            {post.content?.slice(0, 150)}
                        </span>
                    </summary>

                    <p class="text-break mb-2">
                        {post.content?.slice(150)}
                    </p>
                    {#if post.thumbnail}
                        <img
                            src={post.thumbnail}
                            alt="Full Preview"
                            class="rounded border shadow-sm"
                            style="max-width: 250px; height: auto;"
                        />
                    {/if}
                </details>

                <!-- Actions -->
                <div class="row g-2 align-items-center">
                    <div class="col-md-7">
                        <div class="input-group">
                            <select
                                class="form-select"
                                id="stance-{post.id}"
                                bind:value={selectedStances[post.id]}
                                onchange={(e) => {
                                    const s = stances.find(
                                        (st) => st.id === e.target.value,
                                    );
                                    if (!s) return;
                                    selectedNeeds[post.id] = getAvailableKeys(
                                        post,
                                    ).filter((k) => !!s[k]);
                                    // trigger rerender
                                    selectedNeeds = {
                                        ...selectedNeeds,
                                    };
                                }}
                            >
                                <option value={undefined} disabled selected
                                    >-- Choose a stance --</option
                                >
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
                                onclick={() => (activePostForStance = post)}
                            >
                                + New Stance
                            </button>
                        </div>
                    </div>
                    <div
                        class="col-md-5 text-md-end mt-3 mt-md-0 d-flex align-items-center h-100 justify-content-end gap-3"
                    >
                        <div
                            class="d-flex flex-column gap-1 me-2 align-items-start"
                        >
                            <label
                                class="form-check m-0 d-flex align-items-center gap-1"
                                style="cursor: pointer;"
                            >
                                <input
                                    type="checkbox"
                                    class="form-check-input"
                                    bind:checked={promotions[post.id]}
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
                                    bind:checked={reports[post.id]}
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
                {#if selectedStances[post.id]}
                    {@const stance = stances.find(
                        (s) => s.id === selectedStances[post.id],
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
                                checked={selectedNeeds[post.id]?.includes(key)}
                                onchange={(e) => {
                                    const set = new Set(
                                        selectedNeeds[post.id] || [],
                                    );
                                    e.target.checked
                                        ? set.add(key)
                                        : set.delete(key);
                                    selectedNeeds[post.id] = Array.from(set);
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
                                    const set = new Set(
                                        selectedNeeds[post.id] || [],
                                    );
                                    e.target.value.length > 0
                                        ? set.add(key)
                                        : set.delete(key);
                                    selectedNeeds[post.id] = Array.from(set);
                                    try {
                                        await pb
                                            .collection("stance")
                                            .update(stance.id, {
                                                [key]: e.target.value,
                                            });
                                        updateCache();
                                    } catch (err) {
                                        console.error(
                                            "Failed to save inline stance edit:",
                                            err,
                                        );
                                    }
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
        </div>
    {/key}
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
                <h5 class="modal-title fw-bold">Create New Strategy 🧠</h5>
                <button
                    class="btn-close"
                    data-bs-dismiss="modal"
                    aria-label="Close"
                ></button>
            </div>

            <div class="modal-body">
                <div class="mb-4">
                    <input
                        type="text"
                        class="form-control"
                        id="stanceId"
                        bind:value={formId}
                        placeholder="stance title"
                        required
                    />
                </div>

                <!-- Domestic -->
                <div class="col-md-6">
                    <TwitterTextarea
                        id="kh_kh"
                        bind:value={formKhKh}
                        rows={3}
                        placeholder="KH - KH"
                    />
                    {#if formKhKh.length > 0}
                        <div
                            class="form-text small mt-1 text-end"
                            class:text-danger={formKhKh.length > 280}
                            class:fw-bold={formKhKh.length > 280}
                        >
                            {formKhKh.length} / 280
                        </div>
                    {/if}
                </div>
                <div class="col-md-6">
                    <TwitterTextarea
                        id="th_th"
                        bind:value={formThTh}
                        rows={3}
                        placeholder="TH - TH"
                    />
                    {#if formThTh.length > 0}
                        <div
                            class="form-text small mt-1 text-end"
                            class:text-danger={formThTh.length > 280}
                            class:fw-bold={formThTh.length > 280}
                        >
                            {formThTh.length} / 280
                        </div>
                    {/if}
                </div>

                <!-- Cross-border -->
                <div class="col-md-6">
                    <TwitterTextarea
                        id="kh_th"
                        bind:value={formKhTh}
                        rows={3}
                        placeholder="KH - TH"
                    />
                    {#if formKhTh.length > 0}
                        <div
                            class="form-text small mt-1 text-end"
                            class:text-danger={formKhTh.length > 280}
                            class:fw-bold={formKhTh.length > 280}
                        >
                            {formKhTh.length} / 280
                        </div>
                    {/if}
                </div>
                <div class="col-md-6">
                    <TwitterTextarea
                        id="th_kh"
                        bind:value={formThKh}
                        rows={3}
                        placeholder="TH - KH"
                    />
                    {#if formThKh.length > 0}
                        <div
                            class="form-text small mt-1 text-end"
                            class:text-danger={formThKh.length > 280}
                            class:fw-bold={formThKh.length > 280}
                        >
                            {formThKh.length} / 280
                        </div>
                    {/if}
                </div>
            </div>

            <div class="modal-footer bg-light">
                <button
                    class="btn btn-outline-secondary px-4"
                    data-bs-dismiss="modal">Cancel</button
                >
                <button type="submit" class="btn btn-success px-4 fw-bold"
                    >Create & Select 🚀</button
                >
            </div>
        </form>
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
