import { pb } from "$lib/pocketbase";

export const ssr = false;
export const prerender = true;

export const load = async () => {
    let memberCount = parseInt(localStorage.getItem("memberCount") || "0");
    const lastRefresh = localStorage.getItem("memberLastRefresh");
    // if it has already been an hour ago, don't refresh
    const oneHrAgo = new Date(Date.now() - 3600 * 1000);
    const needRefresh = new Date(lastRefresh) < oneHrAgo;
    if (needRefresh || !memberCount) {
        await pb.send('/member_count')
            .then(({ count }) => memberCount = count)
            .catch(() => { });
        localStorage.setItem("memberCount", memberCount);
        localStorage.setItem("memberLastRefresh", new Date().toISOString());
    }
    return { memberCount };
}