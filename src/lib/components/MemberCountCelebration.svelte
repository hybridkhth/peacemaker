<script>
    import { scale, fade } from "svelte/transition";
    import { onMount } from "svelte";

    export let oldCount;
    export let newCount;
    export let onComplete;

    let displayCount = oldCount;
    let showCelebration = false;

    onMount(() => {
        // Animate the count going up
        const duration = 2000;
        const steps = 30;
        const increment = (newCount - oldCount) / steps;
        const stepDuration = duration / steps;

        let currentStep = 0;
        const interval = setInterval(() => {
            currentStep++;
            displayCount = Math.min(
                Math.round(oldCount + increment * currentStep),
                newCount,
            );

            if (currentStep >= steps) {
                clearInterval(interval);
                displayCount = newCount;
                showCelebration = true;

                // Auto-close after showing celebration
                setTimeout(() => {
                    if (onComplete) onComplete();
                }, 2000);
            }
        }, stepDuration);

        return () => clearInterval(interval);
    });
</script>

<div
    class="member-count-overlay d-flex flex-column align-items-center justify-content-center"
    in:fade
    out:fade
>
    <div class="text-center" in:scale={{ start: 0.8, duration: 300 }}>
        <div class="mb-3">
            <h2 class="fw-bold text-primary mb-2">🎉 Community Growing! 🎉</h2>
            <p class="text-muted">New peacemakers have joined</p>
        </div>

        <div class="count-display mb-4">
            <div class="display-1 fw-bold text-success count-number">
                {displayCount.toLocaleString()}
            </div>
            <div class="text-muted small">Peacemakers</div>
        </div>

        {#if showCelebration}
            <div class="celebration" in:scale={{ start: 0, duration: 400 }}>
                <div class="badge bg-success fs-5 px-4 py-2">
                    +{(newCount - oldCount).toLocaleString()} New Members!
                </div>
            </div>
        {/if}
    </div>
</div>

<style>
    .member-count-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(255, 255, 255, 0.98);
        z-index: 9999;
        backdrop-filter: blur(10px);
    }

    .count-number {
        font-size: 5rem;
        text-shadow: 0 4px 20px rgba(25, 135, 84, 0.2);
        animation: pulse-grow 0.5s ease-in-out infinite alternate;
    }

    @keyframes pulse-grow {
        0% {
            transform: scale(1);
        }
        100% {
            transform: scale(1.05);
        }
    }

    .celebration {
        animation: bounce 0.6s ease-in-out;
    }

    @keyframes bounce {
        0%,
        100% {
            transform: translateY(0);
        }
        50% {
            transform: translateY(-20px);
        }
    }
</style>
