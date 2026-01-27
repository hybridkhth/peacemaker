<script>
    import { pb } from "$lib/pocketbase";
    // get the url path
    const token = window.location.pathname.split("/")[2];
    pb.send(`/unsubscribe/${token}`, {
        method: "POST",
    });
</script>

<div class="text-center py-5">
    <h1 class="text-success">
        You have successfully unsubscribed from all notifications.
    </h1>
</div>
