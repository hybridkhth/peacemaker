import { pb } from "$lib/pocketbase";

export const ssr = false;
export const prerender = true;

export const load = async () => {
    let memberCount = parseInt(localStorage.getItem("memberCount") || "0");
    const lastRefresh = localStorage.getItem("memberLastRefresh");
    // if it has already been ah hour ago, don't refresh
    const oneHrAgo = new Date(Date.now() - 60 * 60 * 1000);
    const needRefresh = new Date(lastRefresh) < oneHrAgo;
    if (needRefresh || !memberCount) {
        const res = await pb.send('/member_count').catch(() => { });
        memberCount = res?.count;
        localStorage.setItem("memberCount", memberCount);
        localStorage.setItem("memberLastRefresh", new Date().toISOString());
    }
    return { memberCount };
}