<script>
    import { pb } from "$lib/pocketbase";
    import WelcomeScreen from "$lib/components/WelcomeScreen.svelte";
    import ProposePostModal from "$lib/components/ProposePostModal.svelte";
    import PostCard from "$lib/components/PostCard.svelte";
    import { fade, fly, scale } from "svelte/transition";
    import { subscribeUser, checkSubscription } from "$lib/push";

    export let data;
    let posts = data.posts;
    let isSubscribed = true;
    const rejectedNotification = localStorage.getItem("rejectedNotification");
    const notificationError = localStorage.getItem("notificationError");

    checkSubscription().then((sub) => (isSubscribed = !!sub));

    let showWelcomeScreen = !localStorage.getItem("welcomeAlreadyShown");
    let showDonationPopup = !localStorage.getItem("donationDismissed");

    $: if (
        !isSubscribed &&
        !notificationError &&
        !rejectedNotification &&
        !showWelcomeScreen
    ) {
        if (
            !confirm(
                "Enable notifications? We will only notify you once a day when there's at least 10 posts",
            )
        )
            localStorage.setItem("rejectedNotification", "true");
        else
            subscribeUser()
                .then(() => (isSubscribed = true))
                .catch((err) =>
                    localStorage.setItem("notificationError", err.message),
                );
    }

    let nationality = localStorage.getItem("nationality");

    let completedPosts = JSON.parse(
        localStorage.getItem("completedPosts") || "[]",
    );

    // Overlay Logic
    let showCounterOverlay = false;
    let overlayTally = 0;

    // Modal Element
    let proposeModal;

    function triggerCounterAnimation(currentTally) {
        overlayTally = currentTally;
        showCounterOverlay = true;
        // Wait for zoom in, then increment
        setTimeout(() => overlayTally++, 600);
        // Hide after user registers the change
        setTimeout(() => (showCounterOverlay = false), 2000);
    }

    // Calculate User Stats
    $: totalContributions = completedPosts.length;
</script>

{#if showWelcomeScreen}
    <WelcomeScreen
        on:complete={() => (
            localStorage.setItem("welcomeAlreadyShown", "1"),
            (showWelcomeScreen = false),
            (nationality = localStorage.getItem("nationality"))
        )}
    />
{:else}
    {#if showDonationPopup}
        <div
            class="donation-popup bg-primary text-white p-3 shadow-lg"
            in:fly={{ y: 50, duration: 500 }}
            out:fade
        >
            <div
                class="container d-flex justify-content-between align-items-center"
            >
                <span class="fw-bold">Help fund our mission</span>
                <div class="d-flex gap-2">
                    <a href="/donate" class="btn btn-light btn-sm fw-bold px-3"
                        >Donate Now</a
                    >
                    <button
                        class="btn btn-link text-white text-decoration-none btn-sm px-2"
                        onclick={() => {
                            localStorage.setItem("donationDismissed", "true");
                            showDonationPopup = false;
                        }}
                    >
                        ✕
                    </button>
                </div>
            </div>
        </div>
    {/if}

    <div class="row min-vh-100 align-items-center">
        <div class="col-lg-6 offset-lg-3">
            <!-- Header Widget -->
            <div
                class="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3"
            >
                <div>
                    <span class="badge bg-success rounded-pill mt-1">
                        {totalContributions} Completed
                    </span>
                </div>
                <div class="d-flex gap-2">
                    {#if !isSubscribed && !notificationError}
                        <button
                            class="btn btn-outline-dark btn-sm shadow-sm"
                            onclick={() => {
                                subscribeUser()
                                    .then(() => (isSubscribed = true))
                                    .catch((err) =>
                                        localStorage.setItem(
                                            "notificationError",
                                            err.message,
                                        ),
                                    );
                            }}
                        >
                            Enable Notifications
                        </button>
                    {/if}
                    <button
                        class="btn btn-primary"
                        data-bs-toggle="modal"
                        data-bs-target="#modal"
                    >
                        + Propose Target
                    </button>
                </div>
            </div>

            <div class="card-stack-container position-relative">
                {#if posts.length > 0}
                    {#key posts[0].id}
                        <div
                            in:fly={{ x: 300, duration: 400 }}
                            out:fly={{ x: -300, duration: 400 }}
                            class="active-card"
                        >
                            <PostCard
                                post={posts[0]}
                                {nationality}
                                on:done={() => {
                                    const post = posts[0];
                                    // Trigger Animation
                                    triggerCounterAnimation(post.currentTally);

                                    // API Call
                                    pb.send(`/done/${post.id}`, {
                                        method: "POST",
                                    });

                                    // Optimistic update
                                    completedPosts = [
                                        ...completedPosts,
                                        post.id,
                                    ];
                                    localStorage.setItem(
                                        "completedPosts",
                                        JSON.stringify(completedPosts),
                                    );

                                    // Remove from view - this triggers the shift
                                    posts = posts.filter(
                                        ({ id }) => id !== post.id,
                                    );
                                    localStorage.setItem(
                                        "cachedPosts",
                                        JSON.stringify(posts),
                                    );
                                }}
                            />
                        </div>
                    {/key}
                {:else}
                    <div class="text-center py-5" in:fade>
                        <div class="display-1 mb-3">🎉</div>
                        <h3 class="fw-bold">All Cleared!</h3>
                        <p class="text-muted">
                            You've completed all active missions. Check back
                            later for more!
                        </p>
                    </div>
                {/if}
            </div>
        </div>
    </div>
{/if}

<!-- Modal -->
<ProposePostModal bind:this={proposeModal} {nationality} />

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

<style>
    .card-stack-container {
        min-height: 600px;
        display: flex;
        justify-content: center;
        align-items: flex-start;
    }
    .active-card {
        width: 100%;
        filter: drop-shadow(0 10px 30px rgba(0, 0, 0, 0.1));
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
    .donation-popup {
        position: fixed;
        bottom: 0;
        left: 0;
        width: 100%;
        z-index: 1050;
    }
</style>
