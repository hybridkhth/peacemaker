<script>
    let {
        value = $bindable(""),
        placeholder = "",
        rows = 3,
        limit = 280,
        id = "",
        className = "",
        onchange = undefined,
        style = "",
    } = $props();

    let textareaEl = $state(null);
    let backdropEl = $state(null);

    function syncScroll() {
        if (backdropEl && textareaEl) {
            backdropEl.scrollTop = textareaEl.scrollTop;
            backdropEl.scrollLeft = textareaEl.scrollLeft;
        }
    }

    let beforeLimit = $derived((value || "").slice(0, limit));
    let afterLimit = $derived((value || "").slice(limit));
</script>

<div class="position-relative {className}">
    <!-- Backdrop rendering the colored highlight -->
    <div
        bind:this={backdropEl}
        class="textarea-backdrop form-control form-control-sm text-start overflow-hidden position-absolute w-100 h-100 m-0"
        style="z-index: 1; white-space: pre-wrap; word-break: break-all; word-wrap: break-word; color: transparent !important; background-color: white; border-color: transparent;"
        aria-hidden="true"
    >
        {beforeLimit}{#if afterLimit}<mark
                class="bg-danger"
                style="opacity: 0.3; color: transparent;">{afterLimit}</mark
            >{/if}
    </div>

    <!-- Transparent textarea on top -->
    <textarea
        bind:this={textareaEl}
        {id}
        class="form-control form-control-sm border-secondary border-opacity-25 position-relative bg-transparent"
        style="z-index: 2; {style}"
        {rows}
        {placeholder}
        bind:value
        onscroll={syncScroll}
        oninput={syncScroll}
        {onchange}
    ></textarea>
</div>

<style>
    .textarea-backdrop mark {
        padding: 0;
        margin: 0;
        border-radius: 0;
    }
    textarea:focus {
        background-color: transparent !important;
    }
</style>
