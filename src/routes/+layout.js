import pb from "$lib/pocketbase";

export const ssr = false;
export const prerender = true;

export const load = async () => {
    let memberCount = parseInt(localStorage.getItem("memberCount"));
    const lastRefresh = parseInt(localStorage.getItem("memberLastRefresh"));
    // if it has already been ah hour ago, don't refresh
    const needRefresh = Date.now() - lastRefresh > 60 * 60 * 1000;
    if (needRefresh || !memberCount) {
        const counter = await pb.collection("counter").getOne("1").catch(() => { });
        memberCount = counter?.khmer + counter?.thai + counter?.other;
        localStorage.setItem("memberCount", memberCount);
        localStorage.setItem("memberLastRefresh", Date.now());
    }
    return { memberCount };
}