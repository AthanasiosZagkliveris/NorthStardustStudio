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
    A new stylesheet goes into this list (stylesheets.test.ts fails until it
    does). The Library pages' sheet (development only) stays with them.
*/
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "./colors.generated.css";
import "./sizes.generated.css";
import "./colors.css";
import "./global.css";
import "./remove-button.css";
import "./accent-button.css";
import "./text-links.css";
import "./cell-focus.css";
import "./back-button.css";
import "./add-button.css";
import "./fold-arrow.css";
import "./label-arrow.css";
import "./title-arrow.css";
import "./capability-description.css";
import "./focus-mode.css";
import "./search.css";
import "./option-picker.css";
import "./menu-option.css";
import "./conversation.css";
import "./tools-menu.css";
import "./undo-toast.css";
import "./app-header.css";
import "./workspace.css";
import "./day-button.css";
import "./nav-arrow.css";
import "./text-field.css";
import "./radio-choice.css";
import "./section-tiles.css";
import "./capability-overview.css";
import "./notepad.css";
import "./organization-calendar.css";
import "./system-confirmation.css";
import "./status-shape.css";
import "./fold-head.css";
import "./chip.css";
import "./suggestion-option.css";
import "./card-folding.css";
import "./bullet-rail.css";
import "./conversation-layout.css";
import "./choice-card.css";
import "./rating-scale.css";
import "./numbered-list.css";
import "./card-tile.css";
import "./channel-resource-table.css";
import "./delivery.css";
import "./capability-edges.css";
import "./demand.css";
import "./review.css";
import "./global-settings.css";
import "./landing.css";
import "./first-visit.css";
import "./beta-questionnaire.css";
import "./amount-slider.css";
import "./business-documents.css";
import "./capability-generator.css";
import "./glossary.css";
import "./tab-list.css";
