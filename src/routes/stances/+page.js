import { pb } from '$lib/pocketbase';

export const load = async () => {
    let stances = JSON.parse(localStorage.getItem("cachedStances") || "[]");
    const sevenDayAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000);
    let lastRefresh = localStorage.getItem("stanceLastRefresh");
    const needRefresh = new Date(lastRefresh) < sevenDayAgo;

    if (needRefresh || !stances.length) {
        stances = await pb.collection('stance').getFullList({
            sort: '-rank',
        }).catch(() => { [] });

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
    }

    return { stances };
}