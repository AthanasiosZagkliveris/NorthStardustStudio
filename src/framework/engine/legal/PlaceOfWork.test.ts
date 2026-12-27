import { describe, expect, it } from "vitest";
import { auStateOf, caProvinceOfPostalCode, inWales, ukNationOf, usStateOfZip, workPlaceOf } from "./PlaceOfWork.ts";

/* THE PLACE WHERE THE BUSINESS WORKS (the law by place proposal P1, owner's go 2026-12-27 07:19 UTC+2): read from the address the founder already types. */
describe("the place where the business works", () => {
    it("reads the US state from the ZIP code, the last one in the address, a ZIP+4 too", () => {
        expect(usStateOfZip("1820 K Street\nSacramento\n95811")).toBe("CA");
        expect(usStateOfZip("12345 Main Street, Austin, TX 78701-1234")).toBe("TX");
        expect(usStateOfZip("120 Clinton Street, Suite 3R\nBrooklyn\n11201")).toBe("NY");
        expect(usStateOfZip("Anchorage 99501")).toBe("AK");
        expect(usStateOfZip("No code here")).toBeUndefined();
    });

    it("reads the Canadian province from the postal code's first letter, and keeps X for the two territories that share it", () => {
        expect(caProvinceOfPostalCode("1100 Main St, Vancouver BC V6A 2T1")).toBe("BC");
        expect(caProvinceOfPostalCode("Montréal H2X 1Y4")).toBe("QC");
        expect(caProvinceOfPostalCode("Iqaluit X0A 0H0")).toBe("X");
        expect(caProvinceOfPostalCode("Toronto")).toBeUndefined();
    });

    it("reads the Australian state and the UK nation from the postcode", () => {
        expect(auStateOf("12 Hay St, Perth WA 6000")).toBe("WA");
        expect(ukNationOf("Glasgow G1 1XQ")).toBe("GB-SCT");
        expect(ukNationOf("Belfast BT1 5GS")).toBe("GB-NIR");
        expect(ukNationOf("London E9 5LN")).toBe("GB-ENG");
        // (Wales by its postcode areas and districts: Cardiff, Wrexham, Mold in Flintshire; Chester is England.)
        expect(inWales("Cardiff CF10 1EP")).toBe(true);
        expect(workPlaceOf({ country: "GB", subdivision: "", addressLine1: "Wrexham LL11 1AY" })).toBe("WLS");
        expect(workPlaceOf({ country: "GB", subdivision: "", addressLine1: "Mold CH7 1AB" })).toBe("WLS");
        expect(workPlaceOf({ country: "GB", subdivision: "", addressLine1: "Chester CH1 2HJ" })).toBe("ENG");
    });

    it("takes the place from the address over the place of formation, and keeps the place of formation where the address names none", () => {
        // (A Delaware LLC working in California; a federal corporation in British Columbia; Nunavut chosen, X0A in the address.)
        expect(workPlaceOf({ country: "US", subdivision: "Delaware", addressLine1: "Sacramento 95811" })).toBe("CA");
        expect(workPlaceOf({ country: "US", subdivision: "Delaware", addressLine1: "" })).toBe("DE");
        expect(workPlaceOf({ country: "CA", subdivision: "Federal (Corporations Canada)", addressLine1: "Vancouver V6A 2T1" })).toBe("BC");
        expect(workPlaceOf({ country: "CA", subdivision: "Federal (Corporations Canada)", addressLine1: "" })).toBe("");
        expect(workPlaceOf({ country: "CA", subdivision: "Nunavut", addressLine1: "Iqaluit X0A 0H0" })).toBe("NU");
        expect(workPlaceOf({ country: "GB", subdivision: "", addressLine1: "Glasgow G1 1XQ" })).toBe("SCT");
        expect(workPlaceOf({ country: "IE", subdivision: "", addressLine1: "Limerick V94 X2N3" })).toBe("");
    });
});
