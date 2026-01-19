import pb from "$lib/pocketbase";

export const ssr = false;
export const prerender = true;

export const load = async () => {
    let memberCount = parseInt(localStorage.getItem("memberCount"));
    try {
        const lastRefresh = parseInt(localStorage.getItem("lastRefresh"));
        // if it has already been ah hour ago, don't refresh
        const needRefresh = Date.now() - lastRefresh > 60 * 60 * 1000;
        if (needRefresh || !memberCount) {
            const { khmer, thai, others } = await pb.collection("counter").getOne("1");
            memberCount = thai + khmer + others;
            localStorage.setItem("memberCount", memberCount);
            localStorage.setItem("lastRefresh", Date.now());
        }
    } catch (e) {
        memberCount = 50;
    }
    return { memberCount };
}