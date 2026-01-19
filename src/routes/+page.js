import pb from '$lib/pocketbase';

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
    const sevenDayAgo = Date.now() - 7 * 24 * 3600 * 1000;
    posts = posts.filter(({ createdOn }) => createdOn > sevenDayAgo);
    successfulPosts = successfulPosts.filter(({ createdOn }) => createdOn > sevenDayAgo);

    // refresh every hour
    let lastRefresh = parseInt(localStorage.getItem("lastRefresh"));
    const needRefresh = Date.now() - lastRefresh > 3600 * 1000;

    if (needRefresh || !posts.length || !successfulPosts.length) {
        // Fetch Active Posts
        await pb.collection('post').getList(1, 50, {
            filter: `createdOn > ${sevenDayAgo} && currentTally < targetTally`,
            sort: '-createdOn',
        }).then(({ items }) => posts = items)
            .catch(() => { });
        posts = posts.map(decodeUrl);

        // Fetch Successful Posts
        await pb.collection('post').getList(1, 50, {
            filter: `currentTally >= targetTally`,
            sort: '-createdOn'
        }).then(({ items }) => successfulPosts = items)
            .catch(() => { });
        successfulPosts = successfulPosts.map(decodeUrl);

        // Cache Data
        localStorage.setItem("cachedPosts", JSON.stringify(posts));
        localStorage.setItem("cachedSuccessfulPosts", JSON.stringify(successfulPosts));
        localStorage.setItem("lastRefresh", Date.now().toString());
    }

    // Always filter completed posts based on local user state
    const completedPosts = JSON.parse(localStorage.getItem('completedPosts') || '[]');
    posts = posts.filter(({ id }) => !completedPosts.includes(id));

    return { posts, successfulPosts };
}