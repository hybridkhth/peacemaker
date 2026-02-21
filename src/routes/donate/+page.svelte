<script>
    import { fade, fly } from "svelte/transition";
</script>

<div
    class="container min-vh-100 d-flex flex-column align-items-center justify-content-center py-5"
    in:fade
>
    <div class="col-12 col-md-6 col-lg-4 text-center">
        <div class="mb-4" in:fly={{ y: -20, duration: 600 }}>
            <h1 class="fw-bold mb-3">Support Our Mission</h1>
            <p class="text-muted mb-0">
                Your contribution helps us spread our message of peace
            </p>
        </div>

        <div
            class="qr-container p-4 bg-white rounded-4 shadow-lg mb-4"
            in:fly={{ y: 20, duration: 800, delay: 200 }}
        >
            <img
                src="/payment_qr.jpg"
                alt="Payment QR Code"
                class="img-fluid rounded-3 mb-3 border"
            />
            <div class="alert alert-light border-0 py-2 mb-0">
                <p class="small text-muted mb-0">
                    Scan the QR code with your banking app
                </p>
            </div>
        </div>

        <div class="d-grid gap-2" in:fly={{ y: 20, duration: 800, delay: 400 }}>
            <a
                href="/payment_qr.jpg"
                download="payment_qr.jpg"
                class="btn btn-primary btn-lg rounded-pill shadow-sm"
            >
                Download
            </a>
        </div>
    </div>
</div>

<style>
    .qr-container {
        border: 1px solid rgba(0, 0, 0, 0.05);
        transition: transform 0.3s ease;
    }
    .qr-container:hover {
        transform: translateY(-5px);
    }
    img {
        max-width: 100%;
        height: auto;
    }
</style>
