<script>
    import { onMount } from "svelte";
    import { fly } from "svelte/transition";
    import { Collapse } from "bootstrap";

    export let stance;

    let isExpanded = false;
    let cardElement;
    let collapseElement;
    let bsCollapseInstance = null;

    onMount(() => {
        // Initialize the collapse instance
        if (collapseElement) {
            bsCollapseInstance = new Collapse(collapseElement, {
                toggle: false,
            });
        }

        // Auto-expand on scroll into view (mobile only)
        if (window.innerWidth < 768 && cardElement) {
            const observer = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) expandResponses();
                        else collapseResponses();
                    });
                },
                {
                    rootMargin: "-45% 0px -45% 0px", // Detect when in the middle 10% of the screen
                    threshold: 0,
                },
            );

            observer.observe(cardElement);

            return () => observer.unobserve(cardElement);
        }
    });

    function expandResponses() {
        if (bsCollapseInstance && !isExpanded) {
            bsCollapseInstance.show();
            isExpanded = true;
        }
    }

    function collapseResponses() {
        if (bsCollapseInstance && isExpanded) {
            bsCollapseInstance.hide();
            isExpanded = false;
        }
    }

    function handleMouseEnter() {
        if (window.innerWidth >= 768) expandResponses();
    }

    function handleMouseLeave() {
        if (window.innerWidth >= 768) collapseResponses();
    }
</script>

<div
    bind:this={cardElement}
    onmouseenter={handleMouseEnter}
    onmouseleave={handleMouseLeave}
    role="region"
    class="card border-0 shadow-sm border-start border-4 border-primary transition-all overflow-hidden"
    style="margin-bottom: 1rem;"
>
    <div class="card-body p-4">
        <div class="d-flex justify-content-between align-items-center mb-0">
            <h5 class="fw-bold mb-0 text-primary">
                {stance.id.replace(/_/g, " ")}
            </h5>
            <div class="d-flex gap-2 align-items-center">
                <span class="badge bg-light text-dark border">
                    {new Date(stance.date).toLocaleDateString()}
                </span>
                <button
                    class="btn btn-sm btn-outline-secondary d-md-none"
                    type="button"
                    onclick={() =>
                        isExpanded ? collapseResponses() : expandResponses()}
                >
                    {isExpanded ? "▲" : "▼"}
                </button>
            </div>
        </div>

        <div class="collapse" bind:this={collapseElement}>
            <div class="row g-3 mt-3">
                <!-- Khmer Responses -->
                <div class="col-md-6">
                    <div class="p-3 bg-light rounded h-100">
                        <div class="small fw-bold text-secondary mb-2">
                            🇰🇭 Cambodian → Cambodian
                        </div>
                        <div class="small">
                            {stance.kh_kh || "No strategy defined."}
                        </div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="p-3 bg-light rounded h-100">
                        <div class="small fw-bold text-secondary mb-2">
                            🇰🇭 Cambodian → Thai
                        </div>
                        <div class="small">
                            {stance.kh_th || "No strategy defined."}
                        </div>
                    </div>
                </div>

                <!-- Thai Responses -->
                <div class="col-md-6">
                    <div class="p-3 bg-light rounded h-100">
                        <div class="small fw-bold text-secondary mb-2">
                            🇹🇭 Thai → Thai
                        </div>
                        <div class="small">
                            {stance.th_th || "No strategy defined."}
                        </div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="p-3 bg-light rounded h-100">
                        <div class="small fw-bold text-secondary mb-2">
                            🇹🇭 Thai → Cambodian
                        </div>
                        <div class="small">
                            {stance.th_kh || "No strategy defined."}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>

<style>
    .transition-all {
        transition: all 0.3s ease;
    }
    .card:hover {
        transform: scale(1.01);
    }
</style>
