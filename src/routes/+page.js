import pb from '$lib/pocketbase';

const domainMap = {
    'fb': 'https://www.facebook.com',
    'x': 'https://x.com',
    'ig': 'https://www.instagram.com',
    'tt': 'https://www.tiktok.com',
    'yt': 'https://youtu.be',
    'ytt': 'https://www.youtube.com'
}

export const load = async () => {
    const sevenDaysAgo = Date.now() - 7 * 24 * 3600 * 1000;

    // Always fetch fresh data to ensure progress bars are accurate
    let posts = await pb.collection('post')
        .getFullList({
            filter: `createdOn > ${sevenDaysAgo} && currentTally < targetTally`,
            sort: 'createdOn',
            limit: 50
        });

    const completedPosts = JSON.parse(localStorage.getItem('completedPosts') || '[]');

    // Filter out completed posts for the main view
    posts = posts.filter(({ id }) => !completedPosts.includes(id));

    // Decode URLs
    posts = posts.map(post => {
        for (const [encoded, decoded] of Object.entries(domainMap))
            if (post.url.startsWith(encoded)) {
                post.url = post.url.replace(encoded, decoded);
                break;
            }
        return post;
    });

    // Fetch successful posts (resolved history)
    let successfulPosts = await pb.collection('post')
        .getFullList({
            filter: `currentTally >= targetTally`,
            sort: '-createdOn' // sort by most recently updated/resolved
        });

    successfulPosts = successfulPosts.map(post => {
        for (const [encoded, decoded] of Object.entries(domainMap))
            if (post.url.startsWith(encoded)) {
                post.url = post.url.replace(encoded, decoded);
                break;
            }
        return post;
    });

    return { posts, successfulPosts };
}