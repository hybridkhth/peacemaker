<script>
    import { pb, login } from "$lib/pocketbase";
    import { createEventDispatcher, onMount } from "svelte";
    import { fade, fly, scale } from "svelte/transition";
    const dispatch = createEventDispatcher();

    let phase = 1; // 1: Identity, 2: Manifesto, 3: Login
    let memberCount = 0;
    pb.send("/member_count").then((res) => (memberCount = res.count));
    let countTriggered = false;

    // Phase 2 Manifesto
    let manifestoStep = 0;
    const manifestoPillars = [
        {
            title: "1. Neutralize Immaturity",
            desc: "when we encounter a hate post, we condemn its immaturity and report it.",
            images: ["/examples/immature_kh.jpg", "/examples/immature_th.jpg"],
            color: "#0d6efd",
        },
        {
            title: "2. Promote cross-border Sympathy",
            desc: "when we see a sympathy post of a country, we deploy comments from the opposite side that express sympathy and their mature position on the war",
            images: ["/examples/angry_kh.jpg", "/examples/angry_th.jpg"],
            color: "#198754",
        },
        {
            title: "3. Promote Mature Thinking on complex matters",
            desc: "when there's a condemn post, we make sure to express our mature positions on the subject.",
            images: ["/examples/condemn_kh.jpg", "/examples/condemn_th.jpg"],
            color: "#dc3545",
        },
    ];

    function selectNationality(nat) {
        localStorage.setItem("nationality", nat);
        countTriggered = true;
        setTimeout(() => {
            memberCount++;
            localStorage.setItem("memberCount", memberCount);
        }, 800);
        setTimeout(() => phase++, 2500);
    }
</script>

<div
    class="full-screen-gate d-flex flex-column align-items-center justify-content-center p-4"
>
    <!-- PHASE 1: IDENTITY & MAGNITUDE -->
    {#if phase === 1}
        {#if !countTriggered}
            <div
                class="text-center"
                in:fade={{ duration: 400 }}
                out:fly={{ y: -50, duration: 400 }}
            >
                <h1 class="display-4 fw-bold mb-5">
                    Select your community to begin.
                </h1>

                <div class="d-grid gap-3 d-sm-flex justify-content-center mb-5">
                    <button
                        class="btn btn-outline-dark btn-lg px-5 py-3 btn-identity"
                        onclick={() => selectNationality("kh")}
                    >
                        🇰🇭 KHMER
                    </button>
                    <button
                        class="btn btn-outline-dark btn-lg px-5 py-3 btn-identity"
                        onclick={() => selectNationality("th")}
                    >
                        🇹🇭 THAI
                    </button>
                </div>

                <div class="fs-4 text-muted">
                    Join <span class="counter">{memberCount}</span> peace-builders
                    today.
                </div>
            </div>
        {:else}
            <!-- ANIMATED COUNTER STATE -->
            <div class="text-center" in:scale={{ start: 0.8, duration: 500 }}>
                <div
                    class="display-1 fw-bold text-success"
                    style="font-size: 6rem; transition: all 0.3s;"
                >
                    {memberCount}
                </div>
                <div class="fs-3 text-muted mt-2">Peacemakers Joined</div>
            </div>
        {/if}
    {/if}

    <!-- PHASE 2: MANIFESTO -->
    {#if phase === 2}
        <div
            class="container"
            style="max-width: 800px;"
            in:fly={{ y: 50, duration: 600, delay: 200 }}
            out:fade
        >
            <h1 class="text-center fw-bold mb-5">Our Unified Mission</h1>

            {#if manifestoStep < manifestoPillars.length}
                <div
                    class="pillar-card p-1 shadow-sm rounded mb-5 bg-white"
                    style="border-left-color: {manifestoPillars[manifestoStep]
                        .color};"
                >
                    <h3 class="fw-bold mb-3">
                        {manifestoPillars[manifestoStep].title}
                    </h3>
                    <p class="text-muted fs-5 mb-4">
                        {manifestoPillars[manifestoStep].desc}
                    </p>
                    <div
                        class="d-flex gap-3 justify-content-center overflow-hidden"
                    >
                        {#each manifestoPillars[manifestoStep].images as img, i}
                            <div class="text-center">
                                <img
                                    src={img}
                                    class="screenshot-frame mb-1 img-fluid"
                                    alt="Example Post"
                                    style="max-height: 350px;"
                                />
                            </div>
                        {/each}
                    </div>
                </div>
            {:else}
                <div class="text-center mb-5" in:fade>
                    <h1 class="fw-bold mb-4">Connect with us</h1>
                    <div class="fs-4 mb-3">
                        Email: <a href="mailto:khmerthaipeace@gmail.com" class="text-decoration-none fw-bold">khmerthaipeace@gmail.com</a>
                    </div>
                    <div class="fs-4 mb-5">
                        <a href="https://discord.gg/27XAgTgucJ" target="_blank" class="btn btn-primary btn-lg px-4 py-2">
                             Join our Discord
                        </a>
                    </div>
                </div>
            {/if}

            <div class="text-center">
                <button
                    class="btn {manifestoStep >= manifestoPillars.length - 1
                        ? 'btn-dark'
                        : 'btn-outline-dark'} btn-lg px-5 rounded-pill shadow"
                    onclick={() => {
                        if (manifestoStep >= manifestoPillars.length)
                            dispatch("complete");
                        else manifestoStep++;
                    }}
                >
                    {#if manifestoStep < manifestoPillars.length - 1}
                        next
                    {:else if manifestoStep === manifestoPillars.length - 1}
                        I Accept the Mission
                    {:else}
                        Enter the Platform
                    {/if}
                </button>
            </div>

            <!-- Progress Dots for Manifesto -->
            <div class="d-flex justify-content-center gap-2 mt-4">
                {#each manifestoPillars as _, i}
                    <div
                        class="rounded-circle {i === manifestoStep
                            ? 'bg-dark'
                            : 'bg-secondary opacity-25'}"
                        style="width: 8px; height: 8px;"
                    ></div>
                {/each}
                <div
                    class="rounded-circle {manifestoStep === manifestoPillars.length
                        ? 'bg-dark'
                        : 'bg-secondary opacity-25'}"
                    style="width: 8px; height: 8px;"
                ></div>
            </div>
        </div>
    {/if}
</div>

<style>
    .full-screen-gate {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        z-index: 2000;
        background: radial-gradient(circle at center, #ffffff 0%, #f3f4f6 100%);
        overflow-y: auto;
    }

    .btn-identity {
        font-size: 1.5rem;
        font-weight: 800;
        letter-spacing: 1px;
        transition:
            transform 0.2s,
            box-shadow 0.2s;
    }
    .btn-identity:hover {
        transform: translateY(-3px);
        box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
    }

    .counter {
        font-family: "Courier New", Courier, monospace;
        font-weight: bold;
        transition:
            color 0.3s,
            transform 0.3s;
    }

    .pillar-card {
        border-left: 4px solid #0d6efd;
        background: white;
    }

    .screenshot-frame {
        border: 1px solid #ddd;
        border-radius: 4px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
        max-height: 350px;
        object-fit: contain;
    }
</style>
