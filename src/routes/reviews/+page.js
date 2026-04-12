import { pb } from '$lib/pocketbase';

// other reviewer would've wanted to know if the post has been reviewed
export const load = async () => {
    await pb.collection('users').authRefresh().catch(() => localStorage.removeItem('pb_auth'));
    const sevenDayAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000);
    const posts = await pb.collection('post').getFullList({
        filter: `approved = false && publishedOn > '${sevenDayAgo.toISOString()}'`,
        sort: '-publishedOn',
        expand: 'source',
    }).catch(() => ([]));

    const stances = await pb.collection('stance').getFullList({
        sort: '-rank'
    }).catch(() => ([]));

    const stanceFrequencies = await pb.collection('stance_frequency').getFullList().catch(() => ([]));
    // transform {id, count} to {stanceId: count}
    const stanceFrequenciesMap = stanceFrequencies.reduce((acc, stanceFrequency) => {
        acc[stanceFrequency.id] = stanceFrequency.count;
        return acc;
    }, {});
    // stance frequency is {id, count}, now we sort the stances by frequency
    stances.sort((a, b) => stanceFrequenciesMap[b.id] - stanceFrequenciesMap[a.id]);

    localStorage.setItem("cachedStances", JSON.stringify(stances));
    localStorage.setItem("stanceLastRefresh", new Date().toISOString());

    return { posts, stances };
}
