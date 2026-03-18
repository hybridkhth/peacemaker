import { pb } from '$lib/pocketbase';

// other reviewer would've wanted to know if the post has been reviewed
export const load = async () => {
    const sevenDayAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000);
    posts = await pb.collection('post').getFullList({
        filter: `approved = false && updatedOn > '${sevenDayAgo.toISOString()}'`,
        sort: '-publishedOn',
        expand: 'source',
    }).catch(() => ([]));

    stances = await pb.collection('stance').getFullList({
        filter: 'approved = true',
    }).catch(() => ([]));

    return { posts, stances };
}
