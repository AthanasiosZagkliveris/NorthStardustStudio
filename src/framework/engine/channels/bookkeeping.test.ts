import { describe, expect, it } from "vitest";
import { bookkeepingHelp, type BookkeepingFacts } from "./bookkeeping.ts";
import { SOURCES } from "../Sources.ts";

/* THE BOOKKEEPING CARD'S "i", TAILORED TO THE ORGANISATION (the bookkeeping proposal B2, B6, B7; bookkeeping.ts). */

const today = new Date("2027-01-02");
const lumen: BookkeepingFacts = {
    country: "GB", legalForm: "Private Company Limited by Shares (Ltd)", founders: 1, registered: true, threshold: null,
    subchannels: [{ category: "Direct Payment", name: "Card" }, { category: "Marketplace", name: "Etsy" }, { category: "Marketplace", name: "ClassBento" }],
    payroll: true, stock: true, equipment: true, codes: ["13921", "85520"]
};
const quillfield: BookkeepingFacts = {
    country: "US", legalForm: "Sole Proprietorship", founders: 1, registered: false, threshold: null,
    subchannels: [{ category: "Direct Payment", name: "Invoice" }], payroll: false, stock: false, equipment: false, codes: ["541512"]
};

describe("the Bookkeeping card's \"i\"", () => {
    it("reads Lumen & Loom's answers: a GB company registered for VAT, selling by card and on two marketplaces, with a payroll", () => {
        const help = bookkeepingHelp(lumen, today);
        expect(help.what).toBe("The books every return to HMRC and Companies House is made from.");
        expect(help.work).toEqual([
            "Record every sale and cost, keep the receipts, pay the bills, and match the bank statement to the books.",
            "Match the card payouts to the sales.",
            "Match each Etsy and ClassBento payout to its sales and fees.",
            "Record each payroll: the pay, the tax and contributions withheld, and the payments to HMRC.",
            "Prepare the VAT Return for HMRC each quarter.",
            "Once a year: count the stock, update the list of equipment for depreciation and record the owners' pay, dividends and loans."
        ]);
        expect(help.threshold).toBeUndefined();
        expect(help.watch).toEqual({ lead: "The company's own money", text: "keep it in the company's own bank account, and record each payment to you as pay, a dividend or a loan." });
        expect(help.records).toEqual({ text: "Keep the records for 6 years from the end of the financial year.", source: SOURCES.ukCompanyRecords });
        expect(help.forms.map(page => page.source)).toEqual([SOURCES.ukInvoicesMustInclude, SOURCES.ukCompanyRecords, SOURCES.ukVatReturns, SOURCES.ukFileAccountsAndTaxReturn, SOURCES.ukAppointTaxAgent]);
        expect(help.resources).toEqual({ channels: ["The payout reports from Etsy, ClassBento and the card reader"], common: ["Accounting software that works with Making Tax Digital for VAT", "A business bank account in the company's name"] });
        expect(help.team).toEqual({ common: ["A bookkeeper or accountant"] });
    });

    it("reads Quillfield's answers: a US sole proprietor who invoices", () => {
        const help = bookkeepingHelp(quillfield, today);
        expect(help.what).toBe("The books your tax return to the IRS is made from.");
        expect(help.work).toEqual([
            "Record every sale and cost, keep the receipts, pay the bills, and match the bank statement to the books.",
            "Send invoices and payment links, and chase late payers."
        ]);
        expect(help.watch).toEqual({ lead: "The business's own money", text: "keep it in its own bank account, apart from your own." });
        expect(help.records?.text).toBe("Keep the records for 3 years from the day you file, longer in the cases the IRS names.");
        expect(help.forms.map(page => page.source)).toEqual([SOURCES.usPublication583, SOURCES.usScheduleC, SOURCES.usForm8821]);
        expect(help.resources).toEqual({ channels: [], common: ["Accounting software", "A business bank account"] });
    });

    it("names the threshold month while not registered, and the check in the work", () => {
        const help = bookkeepingHelp({ ...lumen, registered: false, threshold: { tax: "VAT", threshold: "£90,000", month: "Mar 2028", registerBy: "30 Apr 2028" } }, today);
        expect(help.threshold).toBe("The sales pass the VAT threshold of £90,000 in Mar 2028: register by 30 Apr 2028.");
        expect(help.work).toContain("Check the last 12 months' sales against the threshold.");
        expect(help.forms.map(page => page.source)).not.toContain(SOURCES.ukVatReturns);
        expect(help.resources.common[0]).toBe("Accounting software");
    });

    it("follows the country and the legal form", () => {
        expect(bookkeepingHelp({ ...quillfield, country: "GB" }, today).records?.text).toBe("Keep the records for at least 5 years after the 31 January deadline of their tax year.");
        const pty = bookkeepingHelp({ ...quillfield, country: "AU", legalForm: "Proprietary Limited Company (Pty Ltd)", registered: true }, today);
        expect(pty.records?.text).toBe("Keep the records for 7 years: the ATO asks for 5, ASIC for 7.");
        expect(pty.work).toContain("Prepare the BAS for the ATO each quarter.");
        expect(pty.team).toEqual({ common: ["A registered BAS or tax agent"], source: SOURCES.auTpbRegistration });
        expect(pty.forms.map(page => page.source)).toContain(SOURCES.auNominateAgent);
        // (The ATO's page for nominating an agent leaves sole traders out.)
        expect(bookkeepingHelp({ ...quillfield, country: "AU" }, today).forms.map(page => page.source)).not.toContain(SOURCES.auNominateAgent);
        expect(bookkeepingHelp({ ...quillfield, legalForm: "Limited Liability Company (LLC)", founders: 2 }, today).forms.map(page => page.source)).toContain(SOURCES.usForm1065);
        expect(bookkeepingHelp({ ...quillfield, legalForm: "Limited Liability Company (LLC)", founders: 1 }, today).forms.map(page => page.source)).toContain(SOURCES.usScheduleC);
        expect(bookkeepingHelp({ ...quillfield, country: "NZ" }, today).records?.text).toBe("Keep the records for at least 7 tax years.");
        expect(bookkeepingHelp({ ...quillfield, country: "IE", registered: false }, today).forms.map(page => page.source)).not.toContain(SOURCES.ieVatInvoice);
    });

    it("names no bookkeeper for a business that keeps books for others, and banks the cash", () => {
        const practice = bookkeepingHelp({ ...quillfield, country: "CA", codes: ["541215"], subchannels: [{ category: "Direct Payment", name: "Cash" }] }, today);
        expect(practice.team).toEqual({ common: [] });
        expect(practice.work).toContain("Bank the cash takings.");
        expect(practice.what).toBe("The books your tax return to the CRA is made from.");
    });
});
