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

export const load = async ({ url }) => {
    const priorityFetch = url.searchParams.has('priority');

    let posts = JSON.parse(localStorage.getItem("cachedReviews") || '[]');
    let stances = JSON.parse(localStorage.getItem("cachedStances") || '[]');
    // Ensure we have only the most recent posts
    const sevenDayAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000);
    posts = posts.filter(({ updatedOn }) => new Date(updatedOn) > sevenDayAgo);

    // Refresh every hour
    let lastRefresh = localStorage.getItem("lastReviewsRefresh");
    const oneHrAgo = new Date(Date.now() - 3600 * 1000);
    const needRefresh = new Date(lastRefresh) < oneHrAgo;

    if (needRefresh || !posts.length || !stances.length || priorityFetch) {
        // Fetch unapproved posts
        posts = await pb.collection('post').getFullList({
            filter: `updatedOn > '${sevenDayAgo.toISOString()}'`,
            sort: '-updatedOn',
        }).catch(() => ([]));
        posts = posts.map(decodeUrl);

        stances = await pb.collection('stance').getFullList({
            filter: 'approved = true',
        }).catch(() => ([]));

        // Cache the approved posts
        localStorage.setItem("cachedPosts", JSON.stringify(posts.filter(p => p.approved)));
        posts = posts.filter(p => !p.approved);
        localStorage.setItem("cachedReviews", JSON.stringify(posts));
        localStorage.setItem("cachedStances", JSON.stringify(stances));
        localStorage.setItem("lastReviewsRefresh", new Date().toISOString());
    }

    return { posts, stances };
}
