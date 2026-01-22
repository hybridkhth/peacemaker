<script>
    import { pb, login } from "$lib/pocketbase";
    import { createEventDispatcher, onMount } from "svelte";
    import { fade, fly } from "svelte/transition";
    const dispatch = createEventDispatcher();

    let phase = 1; // 1: Identity, 2: Manifesto, 3: Login
    let memberCount = 0;
    pb.collection("counter")
        .getOne("1")
        .then((v) => {
            memberCount = v.thai + v.khmer + v.others;
            localStorage.setItem("memberCount", memberCount);
        });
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
            pb.send(`/new_member/${nat}`, { method: "POST" });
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
                        onclick={() => selectNationality("khmer")}
                    >
                        🇰🇭 KHMER
                    </button>
                    <button
                        class="btn btn-outline-dark btn-lg px-5 py-3 btn-identity"
                        onclick={() => selectNationality("thai")}
                    >
                        🇹🇭 THAI
                    </button>
                    <!-- <button
                        class="btn btn-outline-secondary btn-lg px-5 py-3 btn-identity"
                        onclick={() => selectNationality("others")}
                    >
                        🌏 OTHERS
                    </button> -->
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

            <div
                class="pillar-card p-5 shadow-sm rounded mb-5 bg-white"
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

            <div class="text-center">
                <button
                    class="btn {manifestoStep === manifestoPillars.length - 1
                        ? 'btn-dark'
                        : 'btn-outline-dark'} btn-lg px-5 rounded-pill shadow"
                    onclick={() => {
                        if (manifestoStep == manifestoPillars.length - 1)
                            phase++;
                        else manifestoStep++;
                    }}
                >
                    {manifestoStep === manifestoPillars.length - 1
                        ? "I Accept the Mission"
                        : "next"}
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
            </div>
        </div>
    {/if}

    <!-- PHASE 3: LOGIN -->
    {#if phase === 3}
        <div
            class="text-center"
            in:fly={{ y: 50, duration: 600, delay: 200 }}
            out:fade
        >
            <div class="login-container">
                <div class="notification-icon-large mb-4">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="48"
                        height="48"
                        fill="currentColor"
                        viewBox="0 0 16 16"
                    >
                        <path
                            d="M8 16a2 2 0 0 0 2-2H6a2 2 0 0 0 2 2M8 1.918l-.797.161A4.002 4.002 0 0 0 4 6c0 .628-.134 2.197-.459 3.742-.16.767-.376 1.566-.663 2.258h10.244c-.287-.692-.502-1.49-.663-2.258C12.134 8.197 12 6.628 12 6a4.002 4.002 0 0 0-3.203-3.92L8 1.917zM14.22 12c.223.447.481.801.78 1H1c.299-.199.557-.553.78-1C2.68 10.2 3 6.88 3 6c0-2.42 1.72-4.44 4.005-4.901a1 1 0 1 1 1.99 0A5.002 5.002 0 0 1 13 6c0 .88.32 4.2 1.22 6"
                        />
                    </svg>
                </div>

                <h2 class="fw-bold mb-3">Stay Updated</h2>
                <p
                    class="text-muted fs-5 mb-5"
                    style="max-width: 500px; margin: 0 auto;"
                >
                    Log in with Google to receive notifications about new posts
                    and stay connected with the peacemaker community.
                </p>

                <button
                    class="btn btn-light btn-lg px-5 py-3 shadow-lg google-btn"
                    onclick={() => {
                        dispatch("complete");
                        login();
                    }}
                >
                    <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        class="me-3"
                    >
                        <path
                            fill="#4285F4"
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                            fill="#34A853"
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                            fill="#FBBC05"
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        />
                        <path
                            fill="#EA4335"
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        />
                    </svg>
                    Continue with Google
                </button>

                <div class="mt-4">
                    <button
                        class="btn btn-link text-muted"
                        onclick={() => dispatch("complete")}
                    >
                        Skip for now
                    </button>
                </div>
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

    .login-container {
        max-width: 600px;
        margin: 0 auto;
    }

    .notification-icon-large {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 96px;
        height: 96px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        border-radius: 50%;
        margin: 0 auto;
    }

    .google-btn {
        background: white;
        border: 1px solid #dadce0;
        color: #3c4043;
        font-weight: 500;
        font-size: 1.1rem;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
    }

    .google-btn:hover {
        background: #f8f9fa;
        box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15) !important;
        transform: translateY(-2px);
    }
</style>
