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

    const lastRefresh = parseInt(localStorage.getItem("postsLastRefresh") || "0");
    const needRefresh = Date.now() - lastRefresh > 3600 * 1000;

    if (needRefresh || !posts || !successfulPosts) {
        const sevenDaysAgo = Date.now() - 7 * 24 * 3600 * 1000;

        // Fetch Active Posts
        posts = await pb.collection('post').getFullList({
            filter: `createdOn > ${sevenDaysAgo} && currentTally < targetTally`,
            sort: '-createdOn',
            limit: 50
        }).catch(() => { });
        posts = posts.map(decodeUrl);

        // Fetch Successful Posts
        successfulPosts = await pb.collection('post').getFullList({
            filter: `currentTally >= targetTally`,
            sort: '-createdOn'
        }).catch(() => { });
        successfulPosts = successfulPosts.map(decodeUrl);

        // Cache Data
        localStorage.setItem("cachedPosts", JSON.stringify(posts));
        localStorage.setItem("cachedSuccessfulPosts", JSON.stringify(successfulPosts));
        localStorage.setItem("postsLastRefresh", Date.now().toString());
    }

    // Always filter completed posts based on local user state
    const completedPosts = JSON.parse(localStorage.getItem('completedPosts') || '[]');
    posts = posts.filter(({ id }) => !completedPosts.includes(id));

    return { posts, successfulPosts };
}