import { pb } from '$lib/pocketbase';

export const load = async () => {
    let stances = JSON.parse(localStorage.getItem("cachedStances") || "[]");
    const sevenDayAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000);
    let lastRefresh = localStorage.getItem("stanceLastRefresh");
    const needRefresh = new Date(lastRefresh) < sevenDayAgo;

    if (needRefresh || !stances.length) {
        stances = await pb.collection('stance').getFullList({
            sort: '-date',
        }).catch(() => { [] });

        localStorage.setItem("cachedStances", JSON.stringify(stances));
        localStorage.setItem("stanceLastRefresh", new Date().toISOString());
    }

    return { stances };
}