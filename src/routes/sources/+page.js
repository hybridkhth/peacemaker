import { pb } from '$lib/pocketbase';

export const load = async () => {
    let sources = JSON.parse(localStorage.getItem("cachedSources") || "[]");

    // ensure we have only the most recent posts
    const sevenDayAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000);

    // refresh every hour
    let lastRefresh = localStorage.getItem("sourceLastRefresh");
    const needRefresh = new Date(lastRefresh) < sevenDayAgo;

    if (needRefresh || !sources.length) {
        // Fetch Active Posts
        sources = await pb.collection('source').getFullList().catch(() => ([]));

        // Cache Data
        localStorage.setItem("cachedSources", JSON.stringify(sources));
        localStorage.setItem("sourceLastRefresh", new Date().toISOString());
    }

    return { sources };
}