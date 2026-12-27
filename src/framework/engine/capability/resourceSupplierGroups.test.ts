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

    it("a resource with no group that connects offers no Partners & Suppliers status; an unknown group offers every one", () => {
        expect(resourceHasSupplierGroups("offering", "insurances")).toBe(false);
        expect(resourceHasSupplierGroups("offering", "tickets-trips")).toBe(false);
        expect(resourceHasSupplierGroups("infrastructure", "insurances")).toBe(true);
        expect(resourceHasSupplierGroups("offering", "")).toBe(true);
    });

});
