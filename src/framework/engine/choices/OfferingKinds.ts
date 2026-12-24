/**
 * WHAT AN OFFERING IS, BY ITS TYPE (Questions 16, O31, O32 and O34): the lists an Offering's Function asks, kept in a file of their own because the Competitor card
 * asks them too (Questions 14, K17 and K18; owner, 2026-12-24 20:23 UTC+2, "Ok to both"), so a competitor's offer and an Offering compare by the same ids.
 */

import type { SegmentOption } from "./SegmentQuestions.ts";

const o = (id: string, label: string): SegmentOption => ({ id, label });

/** O31 for a physical product: what kind it is. */
export const PHYSICAL_KIND: readonly SegmentOption[] = [
    o("clothing", "Clothing, shoes & bags"), o("jewellery", "Jewellery"), o("home", "Home & living"), o("art", "Art, prints & paper"), o("toys", "Toys, games & baby"),
    o("beauty", "Beauty, bath & soap"), o("craft", "Craft supplies"), o("electronics", "Electronics"), o("sport", "Sport & outdoor"), o("pets", "Pet supplies")
];
/** O32 for a physical product: which, by kind. */
export const PHYSICAL_WHICH: Readonly<Record<string, readonly SegmentOption[]>> = {
    clothing: [o("clothes", "Clothing"), o("shoes", "Shoes"), o("hats", "Hats, scarves & gloves"), o("bags", "Bags & accessories")],
    jewellery: [o("precious", "Silver, gold or platinum"), o("fashion", "Other metals, beads or resin")],
    home: [o("furniture", "Furniture"), o("soft", "Soft furnishings & bedding"), o("tableware", "Kitchen & tableware"), o("candles", "Candles & home fragrance"),
        o("lighting", "Lamps & lighting"), o("decor", "Decor & ornaments")],
    art: [o("original", "Original art"), o("prints", "Prints & posters"), o("cards", "Cards & stationery"), o("books", "Books & zines")],
    toys: [o("toys", "Toys & soft toys"), o("games", "Games & puzzles"), o("baby", "Baby items")],
    beauty: [o("skincare", "Skin, hair & bath care"), o("soap", "Soap"), o("makeup", "Make-up, nails & fragrance")],
    craft: [o("yarn", "Yarn, fabric & thread"), o("paints", "Paints, dyes & resins"), o("beads", "Beads & parts"), o("kits", "Kits & tools")],
    electronics: [o("mains", "Plugs into the mains"), o("battery", "Runs on batteries or USB"), o("parts", "Parts & accessories")],
    sport: [o("fitness", "Sports & fitness"), o("outdoor", "Camping & outdoor"), o("safety", "Safety gear (helmets, hi-vis)")],
    pets: [o("collars", "Collars, leads & harnesses"), o("beds", "Beds & bowls"), o("pettoys", "Pet toys")]
};
/** O31 for a digital product. */
export const KIND: readonly SegmentOption[] = [o("read", "Something to read, watch or listen to"), o("files", "Files they use in their own work"), o("software", "Software or an app")];
/** O32 for a digital product, by kind. */
export const WHICH: Readonly<Record<string, readonly SegmentOption[]>> = {
    read: [o("book", "A book or guide"), o("course", "A course or lessons"), o("newsletter", "A newsletter or articles"), o("music", "Music or audio"), o("video", "Video or film")],
    files: [o("printables", "Printables"), o("templates", "Templates"), o("graphics", "Graphics or illustrations"), o("fonts", "Fonts"), o("presets", "Presets or brushes"),
        o("patterns", "Patterns"), o("stock", "Stock photos, video or sounds"), o("models", "3D models")],
    software: [o("business", "Business & productivity"), o("finance", "Finance & money"), o("marketing", "Marketing & sales"), o("design", "Design, photo, video & audio"),
        o("developer", "Developer tools"), o("learning", "Learning"), o("health", "Health & fitness"), o("games", "Games"), o("communication", "Communication"), o("utilities", "Utilities")]
};
/** O34 for a service: what the customers have at the end. */
export const END: readonly SegmentOption[] = [
    o("work", "Work made for them"), o("task", "A task done for them"), o("advice", "Advice or a plan"), o("skill", "A skill they learn"), o("experience", "An experience or treatment")
];

/** The kinds an offer of a Type can be (O31, or O34 for a service); none for another Type. */
export function offerKinds(type: string): readonly SegmentOption[] {
    return type === "Physical product" ? PHYSICAL_KIND : type === "Digital product" ? KIND : type === "Service" ? END : [];
}

/** Which one of a kind a product is (O32); none for a service or an unknown kind. */
export function offerWhich(type: string, kind: string): readonly SegmentOption[] {
    return type === "Physical product" ? PHYSICAL_WHICH[kind] ?? [] : type === "Digital product" ? WHICH[kind] ?? [] : [];
}
