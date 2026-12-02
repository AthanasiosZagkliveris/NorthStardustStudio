/**
 * THE TESTS' PAGE SAYS NOTHING OF WHAT IT LACKS (owner, 2026-12-02, "check if there is further space for improvement and optimisation for the code and tests!").
 * jsdom draws nothing and scrolls nothing: it answers a canvas with no context and a scroll with nothing, and prints "Not implemented" each time, some 150 lines
 * a run that hid the lines worth reading. The same answers, given quietly; a test that wants a scroll of its own still puts its own in place.
 * (A file of the group that asks for plain Node -- noEmDash -- has neither, and is left as it is.)
 */
if (typeof window !== "undefined" && typeof HTMLCanvasElement !== "undefined") {
    HTMLCanvasElement.prototype.getContext = (() => null) as unknown as typeof HTMLCanvasElement.prototype.getContext;
    window.scrollTo = (() => undefined) as typeof window.scrollTo;
}
