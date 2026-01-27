<script>
    import { pb, user } from "$lib/pocketbase";
    if (pb.authStore.isValid) pb.collection("users").delete($user.id);
</script>

<div class="text-center py-5">
    <h1 class="text-success">
        You have successfully unsubscribed from all notifications.
    </h1>
</div>
