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
    let posts = JSON.parse(localStorage.getItem("cachedPosts") || "[]");
    let successfulPosts = JSON.parse(localStorage.getItem("cachedSuccessfulPosts") || "[]");

    // ensure we have only the most recent posts
    const sevenDayAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000);
    posts = posts.filter(({ updatedOn }) => new Date(updatedOn) > sevenDayAgo);
    successfulPosts = successfulPosts.filter(({ updatedOn }) => new Date(updatedOn) > sevenDayAgo);

    // refresh every hour
    let lastRefresh = localStorage.getItem("lastRefresh");
    const oneHrAgo = new Date(Date.now() - 3600 * 1000);
    const needRefresh = new Date(lastRefresh) < oneHrAgo;

    if (needRefresh || !posts.length || !successfulPosts.length) {
        // Fetch Active Posts
        posts = await pb.collection('post').getFullList({
            filter: `updatedOn < '${lastRefresh}' && currentTally < targetTally`,
            sort: '-updatedOn',
        }).catch(() => { });
        posts = posts.map(decodeUrl);

        // Fetch Successful Posts
        await pb.collection('post').getList(1, 50, {
            filter: `currentTally >= targetTally`,
            sort: '-updatedOn'
        }).then(({ items }) => successfulPosts = items)
            .catch(() => { });
        successfulPosts = successfulPosts.map(decodeUrl);

        // Cache Data
        localStorage.setItem("cachedPosts", JSON.stringify(posts));
        localStorage.setItem("cachedSuccessfulPosts", JSON.stringify(successfulPosts));
        localStorage.setItem("lastRefresh", new Date().toISOString());
    }

    // Always filter completed posts based on local user state
    const completedPosts = JSON.parse(localStorage.getItem('completedPosts') || '[]');
    posts = posts.filter(({ id }) => !completedPosts.includes(id));

    // make the post.priority (boolean) comes first
    posts.sort((a, b) => b.priority - a.priority);

    return { posts, successfulPosts };
}