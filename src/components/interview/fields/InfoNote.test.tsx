import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import { MemoryRouter } from "react-router-dom";

import { harvardCitation, SOURCES } from "../../../framework/engine/Sources";

import InfoNote, { InfoText } from "./InfoNote";
import { watchOut } from "./infoGroups";

afterEach(cleanup);

describe("InfoNote", () => {

    it("renders a Formula point and a source link", () => {

        render(
            <InfoNote
                label="Sales funnel"
                points={[
                    { title: "Formula", text: "Sales / month = Prospects × Qualified% × Buy%" },
                    "Not every prospect is a real buyer.",
                    { title: "Source", source: SOURCES.breakEvenPoint }
                ]}
            />
        );

        fireEvent.click(screen.getByRole("button", { name: "Sales funnel: what this means" }));

        expect(screen.getByText("Formula:")).toBeTruthy();
        expect(screen.getByText("Sales / month = Prospects × Qualified% × Buy%")).toBeTruthy();

        // The reference as its Harvard in-text citation (owner, 2026-12-15); its full reference is on the Handbook's References page.
        expect(document.querySelector(".info-note-citation")?.textContent).toBe(harvardCitation(SOURCES.breakEvenPoint));
        expect(document.querySelector(".harvard-reference")).toBeNull();

    });

    it("draws the groups in their order, a hairline between two, key values bold (owner, 2026-12-15)", () => {

        render(
            <InfoNote
                label="Price"
                fullList
                points={[
                    "Based on: the full cost {breakEvenPoint}.",
                    "Choose the price customers pay.",
                    "The price then shows in the Business Plan.",
                    "From your Offerings on Foundation & Engagement: £1,500 a month.",
                    "What one sale brings in, 20% of it kept."
                ]}
            />
        );

        fireEvent.click(screen.getByRole("button", { name: "Price: what this means" }));

        const groups = [...document.querySelectorAll("[data-info-group]")].map(node => node.getAttribute("data-info-group"));
        expect(groups).toEqual(["app", "before", "after", "how", "references"]);
        expect(document.querySelectorAll(".info-note-rule")).toHaveLength(4);
        expect([...document.querySelectorAll(".info-note-key")].map(node => node.textContent)).toEqual(["20%", "£1,500"]);
        expect(document.querySelector("[data-info-group=references] .info-note-citation")?.textContent).toBe(harvardCitation(SOURCES.breakEvenPoint));

    });

    it("draws one Watch out after the instructions, kept with the references beyond the three points", () => {

        render(
            <InfoNote
                label="Amounts"
                points={[
                    "Excluding VAT: amounts are net.",
                    "Including VAT: amounts are gross.",
                    "Not registered for VAT: no VAT is charged.",
                    "Use the same basis for every amount.",
                    watchOut("Tax counted as income", "the VAT charged is not revenue."),
                    watchOut("A second one", "is never drawn."),
                    "Based on: the transaction price {ifrs15Revenue}."
                ]}
            />
        );

        fireEvent.click(screen.getByRole("button", { name: "Amounts: what this means" }));

        const groups = [...document.querySelectorAll("[data-info-group]")].map(node => node.getAttribute("data-info-group"));
        expect(groups).toEqual(["app", "watch", "references"]);
        expect(document.querySelectorAll("[data-info-group=app] li")).toHaveLength(3);
        expect(document.querySelector(".info-note-watch-label")?.textContent).toBe("Watch out");
        expect(document.querySelector("[data-info-group=watch]")?.textContent).toBe("Watch outTax counted as income: the VAT charged is not revenue.");
        expect(document.querySelectorAll(".info-note-rule")).toHaveLength(2);

    });

    it("draws a source's words before its citation, and the forms & guides as links kept past the three points (Interface 9 s8)", async () => {

        const opened: (string | URL | undefined)[] = [];
        const open = window.open;
        window.open = ((url?: string | URL) => { opened.push(url); return null; }) as typeof window.open;
        render(
            <InfoNote
                label="Bookkeeping"
                points={[
                    "The books every return to HMRC is made from.",
                    "Record every sale and cost.",
                    "Match the card payouts to the sales.",
                    "Bank the cash takings.",
                    { title: "Source", text: "Keep the records for 6 years.", source: SOURCES.ukCompanyRecords },
                    { title: "Forms & guides, use any that help", links: [{ title: "VAT Returns", source: SOURCES.ukVatReturns }, { title: "Company and accounting records", source: SOURCES.ukCompanyRecords }] }
                ]}
            />
        );

        fireEvent.click(screen.getByRole("button", { name: "Bookkeeping: what this means" }));

        const references = document.querySelector("[data-info-group=references]")!;
        expect(references.querySelector("li")?.textContent).toBe("Source: Keep the records for 6 years. " + harvardCitation(SOURCES.ukCompanyRecords));
        const links = [...references.querySelectorAll(".info-note-links-list a")];
        expect(links.map(link => [link.textContent, link.getAttribute("href")])).toEqual([["VAT Returns", SOURCES.ukVatReturns.url], ["Company and accounting records", SOURCES.ukCompanyRecords.url]]);
        fireEvent.click(links[0]);
        // (Outside the installed app the opener falls back to the browser's own window, a moment later.)
        await new Promise(resolve => setTimeout(resolve, 0));
        expect(opened).toEqual([SOURCES.ukVatReturns.url]);
        window.open = open;

    });

    it("draws a place by its name as a link that opens it, after its bold title, and plain words outside the router (the bookkeeping proposal, change 5)", () => {

        const point = { title: "Done in", text: "Bookkeeping", place: { kind: "card" as const, systemNumber: 3, sectionNumber: 3, card: "activity-a8" } };
        const { unmount } = render(<MemoryRouter><InfoNote label="Type" points={["Sent every year.", point]} /></MemoryRouter>);
        fireEvent.click(screen.getByRole("button", { name: "Type: what this means" }));
        const item = [...document.querySelectorAll("li")].find(node => node.textContent === "Done in: Bookkeeping")!;
        expect(item.querySelector(".info-note-point-title")?.textContent).toBe("Done in:");
        expect(item.querySelector("button")?.textContent).toBe("Bookkeeping");
        unmount();

        render(<InfoNote label="Type" points={["Sent every year.", point]} />);
        fireEvent.click(screen.getByRole("button", { name: "Type: what this means" }));
        const plain = [...document.querySelectorAll("li")].find(node => node.textContent === "Done in: Bookkeeping")!;
        expect(plain.querySelector("button")).toBeNull();

    });

    it("never draws a number before a colon as a name: a rating's point is no step of a list (owner, 2026-12-23)", () => {

        render(<InfoNote label="Trend" points={["Where the market is heading.", "1: falling demand. 3: flat."]} />);
        fireEvent.click(screen.getByRole("button", { name: "Trend: what this means" }));
        expect(document.querySelectorAll(".info-note-point-title")).toHaveLength(0);

    });

    it("draws an option's name before its colon bold", () => {

        render(<InfoNote label="Buyer" points={["What the buyer buys for.", "Direct Buyers: purchasing for their own use."]} />);
        fireEvent.click(screen.getByRole("button", { name: "Buyer: what this means" }));
        expect([...document.querySelectorAll(".info-note-point-title")].map(node => node.textContent)).toEqual(["Direct Buyers:"]);

    });

    it("opens the reference in the Handbook from its citation", () => {

        render(
            <MemoryRouter>
                <InfoNote label="Rate" points={["A rate.", { title: "Source", source: SOURCES.breakEvenPoint }]} />
            </MemoryRouter>
        );

        fireEvent.click(screen.getByRole("button", { name: "Rate: what this means" }));

        const citation = screen.getByRole("button", { name: harvardCitation(SOURCES.breakEvenPoint) });
        expect(citation.getAttribute("data-reference")).toBe("breakEvenPoint");

    });


    it("never links a source whose domain is not accepted", () => {

        render(
            <InfoNote
                label="Rate"
                points={[
                    "A rate.",
                    {
                        title: "Source",
                        source: {
                            authors: ["Some Blog"],
                            year: "2026",
                            title: "Rate",
                            publisher: "Some Blog",
                            url: "https://example.com/rate",
                            checked: "2026-09-29"
                        }
                    }
                ]}
            />
        );

        fireEvent.click(screen.getByRole("button", { name: "Rate: what this means" }));

        expect(screen.queryByRole("link")).toBeNull();
        expect(document.querySelector(".harvard-reference")?.textContent).toBe("Some Blog (2026) Rate. Available at: https://example.com/rate (Accessed: 29 September 2026).");

    });

    it("glues the i to the last word of its label", () => {

        const { container } = render(
            <span>
                <InfoText text="Working Hours per Client">
                    <InfoNote label="Working hours" points={["Hours a month."]} />
                </InfoText>
            </span>
        );

        const glue = container.querySelector(".info-note-glue");

        expect(glue).toBeTruthy();
        expect(glue!.firstChild!.textContent).toBe("Client");
        expect(glue!.querySelector(".info-note")).toBeTruthy();
        expect(container.firstElementChild!.firstChild!.textContent).toBe("Working Hours per ");

    });

    it("keeps a label's i before its colon (owner, 2026-12-15)", () => {

        const { container } = render(
            <span>
                <InfoText text="Limited by:">
                    <InfoNote label="Limited by" points={["The fewest sales a month."]} />
                </InfoText>
            </span>
        );

        const glue = container.querySelector(".info-note-glue")!;

        expect(glue.firstChild!.textContent).toBe("by");
        expect(glue.lastChild!.textContent).toBe(":");
        expect(glue.lastChild!.previousSibling).toBe(glue.querySelector(".info-note"));

    });

    it("leaves a label without a note as plain text", () => {

        const { container } = render(
            <span>
                <InfoText text="Price">{false}</InfoText>
            </span>
        );

        expect(container.querySelector(".info-note-glue")).toBeNull();
        expect(container.textContent).toBe("Price");

    });

    it("opens inside a locked card's disabled fieldset, by tap and by key (owner, 2026-12-03)", () => {

        render(<fieldset disabled><InfoNote label="Team" points={["Who does this work."]} /></fieldset>);
        const button = screen.getByRole("button", { name: "Team: what this means" });
        expect((button as HTMLButtonElement).disabled).toBeFalsy();
        fireEvent.click(button);
        expect(screen.getByText("Who does this work.")).toBeTruthy();
        fireEvent.click(button);
        fireEvent.keyDown(button, { key: "Enter" });
        expect(button.getAttribute("aria-expanded")).toBe("true");

    });

    it("draws a warning as a red \"!\" that opens its note as an \"i\" does (owner, 2026-12-14)", () => {

        render(<InfoNote tone="warning" label="Price" points={["Below the adult minimum wage."]} />);
        const button = screen.getByRole("button", { name: "Price: warning" });
        expect(button.textContent).toBe("!");
        expect(button.className).toContain("info-note-warning");
        fireEvent.click(button);
        expect(screen.getByText("Below the adult minimum wage.")).toBeTruthy();

    });

    it("lays a law's figure out by date, one value a row with whom it is for first, each line its own (Interface 9 s8.9; owner, 2026-12-27)", () => {

        render(
            <InfoNote
                label="Rate"
                points={[
                    {
                        title: "Minimum wage, per hour",
                        figure: {
                            periods: [
                                { heading: "From 1 Apr 2026", rows: [{ label: "21 and over", value: "£12.71" }, { label: "18 to 20", value: "£10.85" }] },
                                { heading: "From 1 Apr 2027", rows: [{ label: "21 and over", value: "£13.21" }, { label: "18 to 20", value: "£11.27" }] }
                            ],
                            checked: "Checked 27 Dec 2026."
                        }
                    }
                ]}
            />
        );

        fireEvent.click(screen.getByRole("button", { name: "Rate: what this means" }));

        const periods = [...document.querySelectorAll(".info-note-figure-period")];
        expect(periods.map(period => period.querySelector(".info-note-figure-heading")?.textContent)).toEqual(["From 1 Apr 2026", "From 1 Apr 2027"]);
        // (A description list: each row read out as whom it is for, then the value, bold.)
        const rows = [...periods[0].querySelectorAll(".info-note-figure-row")].map(row => [row.querySelector("dt")?.textContent, row.querySelector("dd .info-note-key")?.textContent]);
        expect(rows).toEqual([["21 and over", "£12.71"], ["18 to 20", "£10.85"]]);
        expect(document.querySelector(".info-note-figure")?.textContent).not.toContain(";");
        expect(screen.getByText("Checked 27 Dec 2026.")).toBeTruthy();

    });

});
