/**
 * ONE ANSWER PER DRAW (the deep clean, 2026-12-10; Research 12, s4): a Segment's dialog reads the same effective answers many times in one draw -- each Offering's
 * context reads every Profile's answers three times, each Competitor's card the Segment's Journey suggestions, which read them all again. Wrapped in this, a
 * function answers the same objects (a Profile, its Segment, the Organisation's identity) with what it worked out the first time, until the work in hand ends:
 * the store is emptied once it ends (a microtask), so an answer changed between two draws is always read anew. The values handed back are shared: read them, never change them.
 */
const NONE = {};

export function sameTask<Args extends (object | undefined)[], Result>(work: (...args: Args) => Result): (...args: Args) => Result {
    let store: WeakMap<object, unknown> | null = null;
    return (...args: Args): Result => {
        if (!store) {
            store = new WeakMap();
            queueMicrotask(() => {
                store = null;
            });
        }
        let level: WeakMap<object, unknown> = store;
        for (let at = 0; at < args.length - 1; at++) {
            const key = args[at] ?? NONE;
            let next = level.get(key) as WeakMap<object, unknown> | undefined;
            if (!next) {
                next = new WeakMap();
                level.set(key, next);
            }
            level = next;
        }
        const last = args[args.length - 1] ?? NONE;
        if (level.has(last)) {
            return level.get(last) as Result;
        }
        const result = work(...args);
        level.set(last, result);
        return result;
    };
}
