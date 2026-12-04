/*
    EVERY STYLESHEET, IN ONE ORDER (owner, 2026-11-30, phone round 12: "It looks a deeper root issue").
    Before this list, each component imported its own stylesheet and the pages
    were loaded on demand, so the order of the files -- which decides between
    two rules of equal weight -- hung on the page opened first, and the built
    app bundled them in another order than the dev server: "SIC 13921" stood
    under "Primary" on the owner's phone while every check, run on the dev
    server, saw them on one line. Imported once, first, from main.tsx, this
    list fixes the order for the dev server and the built app alike; a
    component's own import of a file listed here adds nothing. The order is
    the one the dev server gave a System page (the screens checked so far),
    then Settings, the Landing, the Workbook and the generator.
    A new stylesheet goes into the list in app.css, which brings every sheet
    into the cascade layer `app` (stylesheets.test.ts fails until it does). The Library pages' sheet (development only) stays with them.
*/
import "./app.css";
