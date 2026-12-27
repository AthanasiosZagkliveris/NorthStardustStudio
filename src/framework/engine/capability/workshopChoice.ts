/**
 * WHICH WORKSHOP? (the Offering-made cards plan, step 4; owner, 2026-12-27 04:51 UTC+2: "If 3 offering require work shop, and 2 of them stock, how could I control
 * that they use the same or different workshop or stock?"; the Offering-made cards proposal, section 2): an Offering you make yourself
 * (Physical product, What is your role? You make it, made by your organisation), where the Organisation already holds a Workshop & Storage card, says which one it
 * is made in, or A new one. The answer is the card's own Offerings tick: the chosen card is ticked for it, every other Workshop & Storage card unticked, so the
 * card's Offerings field and this question always say the same. A new one makes a Workshop & Storage card named for the Offering. The stock is chosen in Make the
 * products' Inputs, as before.
 */
import { createBusinessResourceSlot } from "../answers/AnswerBusinessCapability.ts";
import type { BusinessCapabilityValue, BusinessResourceSlotValue } from "./types.ts";

/** The answer for a new card. */
export const NEW_WORKSHOP = "new";

const isWorkshop = (slot: BusinessResourceSlotValue) => slot.group === "workshop-storage";

/** The Organisation's Workshop & Storage cards, in card order. */
export const workshopsOf = (capability: BusinessCapabilityValue): BusinessResourceSlotValue[] => capability.offering.resources.filter(isWorkshop);

/** The Workshop & Storage card ticked for the Offering, "" for none. */
export const chosenWorkshop = (capability: BusinessCapabilityValue, offeringId: string): string =>
    workshopsOf(capability).find(slot => slot.offeringIds.includes(offeringId))?.id ?? "";

/** The capability with the Offering's workshop chosen: that card ticked, the other Workshop & Storage cards unticked (their share for it gone); A new one makes the card. */
export function withWorkshopChosen(capability: BusinessCapabilityValue, offeringId: string, choice: string, offeringName: string): BusinessCapabilityValue {
    const untick = (slot: BusinessResourceSlotValue): BusinessResourceSlotValue => {
        if (!slot.offeringIds.includes(offeringId)) {
            return slot;
        }
        const { [offeringId]: _gone, ...shares } = slot.offeringShares ?? {};
        return { ...slot, offeringIds: slot.offeringIds.filter(id => id !== offeringId), offeringShares: shares };
    };
    const resources = capability.offering.resources.map(slot => !isWorkshop(slot) ? slot
        : slot.id === choice ? (slot.offeringIds.includes(offeringId) ? slot : { ...slot, offeringIds: [...slot.offeringIds, offeringId] })
        : untick(slot));
    const made = choice === NEW_WORKSHOP
        ? [{ ...createBusinessResourceSlot(), category: "workspace", group: "workshop-storage", name: "Workshop & Storage: " + (offeringName.trim() || "Unnamed Offering"), offeringIds: [offeringId] }]
        : [];
    return { ...capability, offering: { ...capability.offering, resources: [...resources, ...made] } };
}
