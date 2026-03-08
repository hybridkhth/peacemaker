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
    let posts = JSON.parse(localStorage.getItem("cachedPosts") || "[]");

    // ensure we have only the most recent posts
    const sevenDayAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000);
    posts = posts.filter(({ updatedOn }) => new Date(updatedOn) > sevenDayAgo);

    // refresh every hour
    let lastRefresh = localStorage.getItem("lastRefresh");
    const oneHrAgo = new Date(Date.now() - 3600 * 1000);
    const needRefresh = new Date(lastRefresh) < oneHrAgo;

    if (needRefresh || !posts.length || priorityFetch) {
        // Fetch Active Posts
        posts = await pb.collection('post').getFullList({
            filter: `updatedOn > '${sevenDayAgo.toISOString()}' && currentTally < targetTally`,
            sort: '-updatedOn',
            expand: 'stance',
        }).catch(() => ([]));
        posts = posts.map(decodeUrl);

        // save the unapproved as to be reviewed
        localStorage.setItem("cachedReviews", JSON.stringify(posts.filter(p => !p.approved)));
        posts = posts.filter(p => p.approved);
        localStorage.setItem("cachedReviews", JSON.stringify(posts));
        localStorage.setItem("lastRefresh", new Date().toISOString());
    }

    // Always filter completed posts based on local user state
    const completedPosts = JSON.parse(localStorage.getItem('completedPosts') || '[]');
    posts = posts.filter(({ id }) => !completedPosts.includes(id));
    // filter the post that had nothing for me to say
    const nationality = localStorage.getItem('nationality');

    posts = posts.filter(post => {
        const stance = post.expand.stance;
        if (nationality === 'kh')
            return stance.kh_kh || stance.kh_th;
        else
            return stance.th_th || stance.th_kh;
    });

    // Sorting: urgent first, then by remaining tally (smallest first), then by updatedOn (newest first)
    posts.sort((a, b) => {
        // 1. Urgent first
        if (!!b.priority !== !!a.priority) return b.priority ? 1 : -1;

        // 2. Remaining tally (smaller difference first)
        const diffA = (a.targetTally || 50) - (a.currentTally || 0);
        const diffB = (b.targetTally || 50) - (b.currentTally || 0);
        if (diffA !== diffB) return diffA - diffB;

        // 3. UpdatedOn (newest first)
        return new Date(b.updatedOn) - new Date(a.updatedOn);
    });

    return { posts };
}