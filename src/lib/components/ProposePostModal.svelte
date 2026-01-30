<script>
    import { pb } from "$lib/pocketbase";
    import { Modal } from "bootstrap";

    export let id = "modal";

    let formUrl = "";

    const submitPost = () => {
        if (!formUrl) return alert("Please fill in all fields");

        pb.collection("post")
            .create({
                url: formUrl,
                targetTally: 50, //default
            })
            .then(() => {
                alert("Your post will be reviewed by our core team");
                const modalEl = document.getElementById(id);
                const modal = Modal.getInstance(modalEl);
                modal.hide();
                formUrl = "";
            })
            .catch((err) => {
                if (err.message == "Failed to create record.")
                    alert("This post already exists.");
                else alert(err.message);
            });
    };
</script>

<div class="modal fade" {id}>
    <div class="modal-dialog modal-dialog-centered">
        <form
            class="modal-content border-0 shadow"
            onsubmit={(e) => {
                e.preventDefault();
                submitPost();
            }}
        >
            <div class="modal-header bg-light">
                <h5 class="modal-title fw-bold">Propose New Post</h5>
                <button
                    class="btn-close"
                    data-bs-dismiss="modal"
                    aria-label="Close"
                ></button>
            </div>

            <div class="modal-body p-4">
                <input
                    type="url"
                    class="form-control form-control-lg"
                    bind:value={formUrl}
                    placeholder="https://facebook.com/..."
                    required
                />
            </div>

            <div class="modal-footer bg-light">
                <button type="submit" class="btn btn-primary"> Submit </button>
            </div>
        </form>
    </div>
</div>
