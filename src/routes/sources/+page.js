import { pb } from '$lib/pocketbase';

const domainMap = {
    'fb': 'https://www.facebook.com',
    'x': 'https://x.com',
    'ig': 'https://www.instagram.com',
    'tt': 'https://www.tiktok.com',
    'yt': 'https://youtu.be',
    'ytt': 'https://www.youtube.com'
}

const decodeUrl = (post) => {
    for (const [encoded, decoded] of Object.entries(domainMap)) {
        if (post.url.startsWith(encoded)) {
            post.url = post.url.replace(encoded, decoded);
            break;
        }
    }
    return post;
};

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
        sources = sources.map(decodeUrl);

        // Cache Data
        localStorage.setItem("cachedSources", JSON.stringify(sources));
        localStorage.setItem("sourceLastRefresh", new Date().toISOString());
    }

    return { sources };
}