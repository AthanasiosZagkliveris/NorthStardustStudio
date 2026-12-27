import { describe, expect, it } from "vitest";
import { BUSINESS_PARTNER_GROUPS, RESOURCE_SUPPLIER_GROUPS, resourceHasSupplierGroups, supplierGroupsFor } from "./partnerGroups.ts";
import { BUSINESS_OFFERING_RESOURCE_GROUPS } from "./costOptions.ts";
import { BUSINESS_RESOURCE_GROUPS } from "../answers/AnswerBusinessCapability.ts";

/* THE GROUPS THAT CONNECT TO EACH RESOURCE (owner, 2026-12-27 15:57 UTC+2; Foundation 2, Display rules, "The groups a resource lists"). */

const placeGroups = (place: "infrastructure" | "offering") =>
    [...BUSINESS_PARTNER_GROUPS[place].partners, ...BUSINESS_PARTNER_GROUPS[place].suppliers].map(group => group.id);

describe("RESOURCE_SUPPLIER_GROUPS", () => {

    it("names every resource group of each place, and only groups of that place", () => {
        const infrastructure = BUSINESS_RESOURCE_GROUPS.flatMap(category => category.kinds.map(kind => kind.id as string));
        const offering = BUSINESS_OFFERING_RESOURCE_GROUPS.flatMap(category => category.kinds.map(kind => kind.id));
        expect(Object.keys(RESOURCE_SUPPLIER_GROUPS.infrastructure).sort()).toEqual([...infrastructure].sort());
        expect(Object.keys(RESOURCE_SUPPLIER_GROUPS.offering).sort()).toEqual([...offering].sort());
        for (const place of ["infrastructure", "offering"] as const) {
            Object.values(RESOURCE_SUPPLIER_GROUPS[place]).flat().forEach(group => expect(placeGroups(place)).toContain(group));
        }
    });

    it("lists only the groups that connect: Business Consumables names Goods & Equipment alone", () => {
        expect(supplierGroupsFor("infrastructure", "business-consumables")).toEqual(["goods-equipment"]);
        expect(supplierGroupsFor("offering", "materials-stock")).toEqual(["producers-wholesalers", "logistics-fulfilment"]);
    });

    it("every resource connects to a group, and every group to a resource except Agencies & Influencers (owner, 2026-12-27 16:50 UTC+2)", () => {
        for (const place of ["infrastructure", "offering"] as const) {
            Object.keys(RESOURCE_SUPPLIER_GROUPS[place]).forEach(resource => expect(resourceHasSupplierGroups(place, resource)).toBe(true));
            const used = new Set(Object.values(RESOURCE_SUPPLIER_GROUPS[place]).flat());
            expect(placeGroups(place).filter(group => !used.has(group))).toEqual(place === "offering" ? ["agencies-influencers"] : []);
        }
        expect(supplierGroupsFor("infrastructure", "certificates")).toEqual(["technical-support", "business-services", "alliances-networks"]);
        expect(supplierGroupsFor("offering", "delivery-running-costs")).toEqual(["landlords-leasing-warehouses"]);
        expect(supplierGroupsFor("offering", "insurances")).toEqual(["logistics-fulfilment"]);
        expect(supplierGroupsFor("offering", "tickets-trips")).toEqual(["venues-organisers"]);
    });

    it("an unknown resource group offers every group", () => {
        expect(resourceHasSupplierGroups("offering", "")).toBe(true);
    });

});
