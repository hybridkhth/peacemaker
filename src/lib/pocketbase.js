import { PUBLIC_PB_URL } from '$env/static/public';
import PocketBase from 'pocketbase';
import { writable } from 'svelte/store';
const pb = new PocketBase(PUBLIC_PB_URL);
const user = writable(pb.authStore.record);
pb.authStore.onChange((_, record) => user.set(record), true);
const login = () => {
    const newWindow = window.open("");
    pb.collection("users").authWithOAuth2({
        provider: "google",
        urlCallback: (url) => (newWindow.location = url),
    });
}
export { pb, user, login };