import { precacheAndRoute } from 'workbox-precaching';

// Filter out entries that might cause 404s in dev mode (like index.html in SvelteKit)
const manifest = (self.__WB_MANIFEST || []).filter(entry => {
    const url = typeof entry === 'string' ? entry : entry.url;
    return !url.endsWith('index.html');
});

precacheAndRoute(manifest);

self.addEventListener('push', (event) => {
    let data = { title: 'Peacemaker', body: 'New notification!' };

    if (event.data) {
        try {
            data = event.data.json();
        } catch (e) {
            data = { title: 'Peacemaker', body: event.data.text() };
        }
    }

    const options = {
        body: data.body,
        icon: '/logo-192.png',
        badge: '/logo-192.png',
        data: data.url || '/',
        vibrate: [100, 50, 100],
        actions: [
            { action: 'open', title: 'Open' }
        ]
    };

    event.waitUntil(
        self.registration.showNotification(data.title, options)
    );
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    const urlToOpen = event.notification.data || '/';

    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
            for (let i = 0; i < windowClients.length; i++) {
                const client = windowClients[i];
                if (client.url === urlToOpen && 'focus' in client) {
                    return client.focus();
                }
            }
            if (clients.openWindow) {
                return clients.openWindow(urlToOpen);
            }
        })
    );
});
