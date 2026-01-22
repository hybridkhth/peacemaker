import { pb } from "$lib/pocketbase";

export const ssr = false;
export const prerender = true;

export const load = async () => {
    let memberCount = localStorage.getItem("memberCount");
    const lastRefresh = localStorage.getItem("memberLastRefresh");
    // if it has already been ah hour ago, don't refresh
    const oneHrAgo = new Date(Date.now() - 60 * 60 * 1000);
    const needRefresh = new Date(lastRefresh) < oneHrAgo;
    if (needRefresh || !memberCount) {
        const counter = await pb.collection("counter").getOne("1").catch(() => { });
        memberCount = counter?.khmer + counter?.thai + counter?.others;
        localStorage.setItem("memberCount", memberCount);
        localStorage.setItem("memberLastRefresh", new Date().toDateString());
    }
    return { memberCount };
}