import { pb } from '$lib/pocketbase';

// other reviewer would've wanted to know if the post has been reviewed
export const load = async () => {
    await pb.collection('users').authRefresh().catch(() => localStorage.removeItem('pb_auth'));
    const sevenDayAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000);
    const posts = await pb.collection('post').getFullList({
        filter: `approved = false && updatedOn > '${sevenDayAgo.toISOString()}'`,
        sort: '-publishedOn',
        expand: 'source',
    }).catch(() => ([]));

    const stances = await pb.collection('stance').getFullList({
        filter: 'approved = true',
    }).catch(() => ([]));

    return { posts, stances };
}
