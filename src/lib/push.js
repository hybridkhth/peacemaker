import { pb, user } from './pocketbase';
import { PUBLIC_VAPID_KEY } from '$env/static/public';
import { get } from 'svelte/store';

function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
        .replace(/-/g, '+')
        .replace(/_/g, '/');

    return new Uint8Array([...atob(base64)].map(c => c.charCodeAt(0)));
}

export async function subscribeUser() {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted')
        throw new Error('Notification permission not granted');

    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(PUBLIC_VAPID_KEY.trim())
    });

    // Save to server
    if (get(user))
        await pb.collection('users').update(get(user).id, {
            pushSubscription: subscription.toJSON()
        });
    else
        await pb.send("/new_guest", {
            method: "POST",
            body: JSON.stringify({
                khmer: localStorage.getItem('nationality') == 'khmer',
                pushSubscription: subscription.toJSON()
            }),
        });
    return subscription;
}

export async function checkSubscription() {
    const registration = await navigator.serviceWorker.ready;
    return await registration.pushManager.getSubscription();
}
