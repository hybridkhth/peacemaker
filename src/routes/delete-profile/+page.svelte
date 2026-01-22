<script>
    import { login, pb, user } from "$lib/pocketbase";
</script>

{#if pb.authStore.isValid}
    <button
        onclick={pb.collection("users").delete($user.id)}
        class="btn btn-danger"
    >
        Unsubscribe
    </button>
{:else}
    <button onclick={login}>login first to unsubscribe</button>
{/if}
