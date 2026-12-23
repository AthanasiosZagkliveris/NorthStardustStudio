/*
    THE CHANNEL FEE DATA (owner, 2026-11-15 15:10 and 15:11: "only information that is related to the answers should be presented ... But should exist as
    data in the app information for any listed one"): one row for every payment provider and marketplace the app knows, in each of the six first-version
    countries (GB, IE, US, CA, AU, NZ). A row is one of three:
      - checked: its rate read from the provider's own page, with the date in its note;
      - not checked: the provider is there, its rate not read yet (no rate is stored, or a figure from a secondary source, said so in its note);
      - not available: the provider does not sell there (or charges no selling fee there, its note says why).
    A new Organization's Channel Fee Table starts from these rows; the Global Settings show only those of the Organization's country that its answers use.
    A row with no rate is never charged (channelFeeRowFor). The figures here are the one owner; Questions 18 and the specifications point here.
*/

/** The channel categories whose subchannels take a fee of each sale (a payment, a website's checkout, a marketplace): their cards show the Fees, and a
 *  subchannel named by the user there has its own row in the Global Settings. */
export const FEE_CHANNEL_CATEGORIES: readonly string[] = ["Direct Payment", "Website", "Marketplace"];

export type ChannelFeeStatus = "checked" | "not-checked" | "not-available";

interface ChannelFeeDatum {
    /** The provider's name as a card or subchannel names it ("Stripe Terminal" before "Stripe": the more particular name first). */
    provider: string;
    /** The country (ISO code). */
    country: string;
    /** The currency of its fixed fee. */
    currency: string;
    status: ChannelFeeStatus;
    commission: string;
    fixedFee: string;
    chargeback: string;
    note: string;
}

/** The six first-version countries and their currencies. */
export const FEE_COUNTRIES: readonly { code: string; currency: string; name: string }[] = [
    { code: "GB", currency: "GBP", name: "UK" },
    { code: "IE", currency: "EUR", name: "Ireland" },
    { code: "US", currency: "USD", name: "the US" },
    { code: "CA", currency: "CAD", name: "Canada" },
    { code: "AU", currency: "AUD", name: "Australia" },
    { code: "NZ", currency: "NZD", name: "New Zealand" }
];

const currencyOf = (country: string): string => FEE_COUNTRIES.find(entry => entry.code === country)?.currency ?? "";
const nameOf = (country: string): string => FEE_COUNTRIES.find(entry => entry.code === country)?.name ?? country;

const CHECKED = "checked 15/11/2026";
/** The rows checked on 2026-11-17 (the owner's yes of 07:16; the coordinator's check against each provider's own page, Library proposals/2026-11-17-fee-rows-check.md). */
const CHECKED_17 = "checked 17/11/2026";
/** The marketplace rows checked again on 2026-12-14 against each marketplace's own page (owner, 2026-12-14 10:27 UTC+2: "find a way to calculate the fees per marketplace"). */
const CHECKED_14 = "checked 14/12/2026";
/** The booking sites and digital platforms checked on 2026-12-22 against each one's own page (the Offering cards plan, S9). */
const CHECKED_22 = "checked 22/12/2026";
/** HMRC's monthly exchange rates for December 2026 (trade-tariff.service.gov.uk, per £1: USD 1.3158, EUR 1.2003, CAD 1.8828, AUD 1.9556, NZD 2.3947): a fee a
 *  marketplace prices in US dollars is held in each country's own currency at these (owner, 2026-12-14 11:00 UTC+2: "Local amount at the official rate"). */
/** The marketplaces K1 added, checked on 2026-12-23 against each one's own pages. */
const CHECKED_23 = "checked 23/12/2026";
const SIX = ["GB", "IE", "US", "CA", "AU", "NZ"] as const;
const AT_HMRC_RATE = "US dollar amounts at HMRC's December 2026 rate";

/** A checked row. */
function checked(provider: string, country: string, commission: string, fixedFee: string, chargeback: string, note: string, currency = currencyOf(country)): ChannelFeeDatum {
    return { provider, country, currency, status: "checked", commission, fixedFee, chargeback, note };
}

/** A row not checked yet: no rate unless one is given from a secondary source (its note says so). */
function notChecked(provider: string, country: string, note = "", commission = "", fixedFee = ""): ChannelFeeDatum {
    return { provider, country, currency: currencyOf(country), status: "not-checked", commission, fixedFee, chargeback: "", note: note || "Not checked yet in " + nameOf(country) };
}

/** A row where the provider does not sell. */
function notAvailable(provider: string, country: string, note = ""): ChannelFeeDatum {
    return { provider, country, currency: currencyOf(country), status: "not-available", commission: "", fixedFee: "", chargeback: "", note: note || "Not available in " + nameOf(country) };
}

/** The marketplaces K1 added (the plan "Segment card & Business System unlock", 2.2; owner's go 2026-12-23 20:37 UTC+2), each with a row for each country. */
export const K1_PROVIDERS = [
    "Wolf & Badger", "OnBuy", "Trade Me", "Faire", "Envato", "Creative Market", "Redbubble", "Apple Books", "Kobo", "itch.io", "Udemy", "Skillshare", "Domestika",
    "Tes", "Teachers Pay Teachers", "Eventbrite", "Airbnb Services & Experiences", "Preply", "PeoplePerHour", "Freelancer.com", "TaskRabbit", "Fresha", "Rover", "Pawshake"
] as const;

/** The providers, in the order a name is matched (the more particular first). Every one has a row for each of the six countries (a data check). */
export const CHANNEL_FEE_PROVIDERS = [
    "Stripe Terminal", "Stripe", "SumUp", "Square", "Zettle", "Shopify Payments", "PayPal Point of Sale", "PayPal",
    "Etsy", "Amazon Handmade", "Amazon KDP", "Amazon", "eBay (private seller)", "eBay", "Not On The High Street", "Folksy", "Gumroad", "Fiverr", "Upwork", "TikTok Shop", "Meta checkout", "Wolt",
    // (The marketplaces added by K1, 2026-12-23.)
    ...K1_PROVIDERS
] as const;

/**
 * THE MARKETPLACES THAT ADD VAT OR GST TO THEIR FEES (owner, 2026-12-14 10:27 UTC+2: fees per marketplace; checked 14/12/2026): their fees are quoted before
 * the tax, and a seller who is not registered for it pays it and cannot reclaim it, so the forecast adds the country's standard rate (the register's
 * "consumption-tax-rate") to these rows' fees when the Legal Entity is not registered. Etsy in every country with the tax (help 360040584433); in the UK eBay
 * (to sellers not VAT registered, since 2017), Amazon and Amazon Handmade (since 1 August 2024), Not On The High Street and Folksy ("plus VAT"). TikTok Shop's
 * UK 9% already includes it. A row not listed adds nothing.
 */
const FEE_TAXED: Readonly<Record<string, readonly string[]>> = {
    GB: ["Etsy", "eBay", "Amazon", "Amazon Handmade", "Not On The High Street", "Folksy", "PeoplePerHour"],
    IE: ["Etsy"],
    CA: ["Etsy"],
    AU: ["Etsy"],
    NZ: ["Etsy"]
};

/** Whether a provider's fees in a country carry VAT or GST on top (FEE_TAXED). */
export function feeTaxed(provider: string, country: string): boolean {
    return (FEE_TAXED[country.trim() || "GB"] ?? []).includes(provider.trim());
}

/**
 * A MARKETPLACE'S SELLING PLAN AND JOINING FEE (owner, 2026-12-14 10:27 UTC+2: fees per marketplace; each from the marketplace's own page, checked
 * 14/12/2026), in the country's currency and before VAT or GST: an amount per item sold or a monthly plan -- the forecast charges whichever is less in each
 * month, as a seller would choose (Amazon's Individual or Professional plan) --, and a one-off fee to join. Etsy's shop setup fee varies by seller and is
 * shown when the shop opens, so it is not held.
 */
interface MarketplacePlan {
    perItem?: number;
    monthly?: number;
    joining?: number;
    note: string;
}

const MARKETPLACE_PLANS: Readonly<Record<string, Readonly<Record<string, MarketplacePlan>>>> = {
    Amazon: {
        GB: { perItem: 0.75, monthly: 25, note: "Individual plan £0.75 an item sold, or Professional £25 a month (sell.amazon.co.uk/pricing)" },
        IE: { perItem: 0.99, monthly: 39, note: "Individual plan €0.99 an item sold, or Professional €39 a month (sellercentral.amazon.ie/welcome/pricing)" },
        US: { perItem: 0.99, monthly: 39.99, note: "Individual plan $0.99 an item sold, or Professional $39.99 a month (sell.amazon.com/pricing)" },
        CA: { perItem: 1.49, monthly: 29.99, note: "Individual plan C$1.49 an item sold, or Professional C$29.99 a month (sell.amazon.ca/pricing)" },
        AU: { perItem: 0.99, monthly: 49.95, note: "Individual plan A$0.99 an item sold, or Professional A$49.95 a month (sell.amazon.com.au/pricing)" }
    },
    "Not On The High Street": {
        GB: { joining: 199, note: "A one-off £199 joining fee (notonthehighstreet.com/join/why)" }
    }
};

/** A marketplace's selling plan and joining fee in a country (MARKETPLACE_PLANS); undefined where it has none. */
export function marketplacePlan(provider: string, country: string): MarketplacePlan | undefined {
    return MARKETPLACE_PLANS[provider.trim()]?.[country.trim() || "GB"];
}

/**
 * WHETHER A PROVIDER SELLS IN A COUNTRY (owner, 2026-11-17 07:16): not where the fee data says it is not available there; a country not given, or a provider the
 * data does not list, counts as offered. Read by the Segment's marketplaces and payment services, so a provider is never suggested where it does not sell.
 */
export function providerOffered(provider: string, country: string | undefined): boolean {
    return !country || !CHANNEL_FEE_DATA.some(row => row.provider === provider && row.country === country && row.status === "not-available");
}

/** A payment service's name in a country: Zettle is PayPal Point of Sale in the US (owner, 2026-11-17 07:16). */
export function paymentServiceName(name: string, country: string | undefined): string {
    return name === "Zettle" && country === "US" ? "PayPal Point of Sale" : name;
}

export const CHANNEL_FEE_DATA: readonly ChannelFeeDatum[] = [
    checked("Stripe Terminal", "GB", "1.4", "0.10", "0.5", "In person, UK cards; " + CHECKED + " on Stripe's UK pricing page"),
    checked("Stripe Terminal", "IE", "1.4", "0.10", "0.5", "In person, EEA cards; " + CHECKED + " on Stripe's Ireland pricing page"),
    checked("Stripe Terminal", "US", "2.7", "0.05", "0.5", "In person; " + CHECKED + " on Stripe's US pricing page"),
    checked("Stripe Terminal", "CA", "2.7", "0.05", "0.5", "In person; " + CHECKED + " on Stripe's Canada pricing page"),
    checked("Stripe Terminal", "AU", "1.65", "0.10", "0.5", "In person; " + CHECKED + " on Stripe's Australia pricing page"),
    checked("Stripe Terminal", "NZ", "2.6", "0.05", "0.5", "In person; " + CHECKED + " on Stripe's New Zealand pricing page"),

    checked("Stripe", "GB", "1.5", "0.20", "0.5", "UK standard cards online (premium UK cards 2.8% + 20p, EEA cards 2.5% + 20p, international cards 3.15% + 20p); " + CHECKED + " on Stripe's UK pricing page"),
    checked("Stripe", "IE", "1.5", "0.25", "0.5", "Standard EEA cards online; " + CHECKED + " on Stripe's Ireland pricing page"),
    checked("Stripe", "US", "2.9", "0.30", "0.5", "Domestic cards online; " + CHECKED + " on Stripe's US pricing page"),
    checked("Stripe", "CA", "2.9", "0.30", "0.5", "Domestic cards online; " + CHECKED + " on Stripe's Canada pricing page"),
    checked("Stripe", "AU", "1.65", "0.30", "0.5", "Standard domestic cards online; " + CHECKED + " on Stripe's Australia pricing page"),
    checked("Stripe", "NZ", "2.65", "0.30", "0.5", "Domestic cards online; " + CHECKED + " on Stripe's New Zealand pricing page"),

    checked("SumUp", "GB", "1.69", "0", "0.5", "In person, the rate for AmEx, premium, credit and non-EU cards (payment links and invoices 2.5%); " + CHECKED + " on SumUp's UK pricing page"),
    checked("SumUp", "IE", "1.69", "0", "0.5", "In person; " + CHECKED + " on SumUp's Ireland pricing page"),
    checked("SumUp", "US", "2.6", "0.10", "0.5", "In person (online 3.5% + $0.15); " + CHECKED + " on SumUp's US pricing page"),
    checked("SumUp", "CA", "2.5", "0", "0.5", "In person, credit cards (debit 0.9%); " + CHECKED + " on SumUp's Canada pricing page"),
    checked("SumUp", "AU", "1.4", "0", "0.5", "In person (payment links 2.1%); " + CHECKED + " on SumUp's Australia pricing page"),
    checked("SumUp", "NZ", "1.7", "0", "0.5", "In person, domestic cards (international cards 2.5%); " + CHECKED_17 + " (sumup.com/en-nz/solo-card-reader)"),

    // (Square: checked 2026-11-17 on its own pages; it does not sell in New Zealand.)
    checked("Square", "GB", "1.75", "0", "0.5", "In person, no fixed fee; " + CHECKED_17 + " (squareup.com/gb/en/pricing)"),
    checked("Square", "IE", "1.75", "0", "0.5", "In person, EU and EEA cards, plus VAT (UK and non-EEA cards add 1.5%); " + CHECKED_17 + " (squareup.com/ie/en/payments/pricing)"),
    checked("Square", "US", "2.6", "0.15", "0.5", "In person; " + CHECKED_17 + " (squareup.com/us/en/pricing)"),
    checked("Square", "CA", "2.5", "0", "0.5", "In person, credit cards (Interac debit 0.75% + C$0.07); " + CHECKED_17 + " (squareup.com/ca/en/payments/our-fees)"),
    checked("Square", "AU", "1.6", "0", "0.5", "In person; " + CHECKED_17 + " (squareup.com/au/en/pricing)"),
    notAvailable("Square", "NZ", "Square does not sell in New Zealand"),

    checked("Zettle", "GB", "1.75", "0", "0.5", "In person; " + CHECKED + " on Zettle's UK pricing page"),
    notChecked("Zettle", "IE", "No official page found for this country"),
    notAvailable("Zettle", "US", "In the US Zettle is PayPal Point of Sale: its own row"),
    notChecked("Zettle", "CA", "No official page found for this country"),
    notChecked("Zettle", "AU", "No official page found for this country"),
    notChecked("Zettle", "NZ", "No official page found for this country"),

    checked("Shopify Payments", "GB", "2", "0.25", "0.5", "Basic plan, online (in person 1.7%); " + CHECKED + " on Shopify's UK pricing page"),
    checked("Shopify Payments", "IE", "2", "0.25", "0.5", "Basic plan, online (in person 1.7%); " + CHECKED + " on Shopify's Ireland pricing page"),
    checked("Shopify Payments", "US", "2.9", "0.30", "0.5", "Basic plan, online (in person 2.6% + $0.10); " + CHECKED + " on Shopify's US pricing page"),
    checked("Shopify Payments", "CA", "2.8", "0.30", "0.5", "Basic plan, online (in person 2.6%); " + CHECKED + " on Shopify's Canada pricing page"),
    checked("Shopify Payments", "AU", "1.7", "0.30", "0.5", "Basic plan, online (in person 1.85%); " + CHECKED + " on Shopify's Australia pricing page"),
    checked("Shopify Payments", "NZ", "2.65", "0.30", "0.5", "Basic plan, online (in person 1.8%); " + CHECKED + " on Shopify's New Zealand pricing page"),

    // (PayPal Point of Sale: Zettle's name in the US, before PayPal so a card named after it takes its own row; checked 2026-11-17.)
    notAvailable("PayPal Point of Sale", "GB", "In the UK it is Zettle: its own row"),
    notAvailable("PayPal Point of Sale", "IE"),
    checked("PayPal Point of Sale", "US", "2.29", "0.09", "0.5", "In person; " + CHECKED_17 + " (paypal.com/us/business/pos-system/pricing)"),
    notAvailable("PayPal Point of Sale", "CA"),
    notAvailable("PayPal Point of Sale", "AU"),
    notAvailable("PayPal Point of Sale", "NZ"),

    checked("PayPal", "GB", "2.9", "0.30", "1", "UK commercial transactions; " + CHECKED + " (paypal.com/uk/business/paypal-business-fees)"),
    checked("PayPal", "IE", "3.4", "0.35", "1", "Commercial transactions; " + CHECKED + " on PayPal's Ireland fees page"),
    checked("PayPal", "US", "3.49", "0.49", "1", "PayPal Checkout; " + CHECKED + " on PayPal's US fees page"),
    checked("PayPal", "CA", "2.9", "0.30", "1", "Commercial transactions; " + CHECKED + " on PayPal's Canada fees page"),
    checked("PayPal", "AU", "2.9", "0.30", "1", "Commercial transactions; " + CHECKED + " on PayPal's Australia fees page"),
    checked("PayPal", "NZ", "3.4", "0.45", "1", "Commercial transactions; " + CHECKED + " on PayPal's New Zealand fees page"),

    checked("Etsy", "GB", "10.98", "0.35", "0", "6.5% transaction fee + 4% + 20p payment processing + 0.48% regulatory operating fee, plus VAT, and the $0.20 listing (£0.15), renewed with each sale; " + AT_HMRC_RATE + "; " + CHECKED_14 + " (etsy.com/legal/fees, Etsy Payments Policy, help 1500011073202)"),
    checked("Etsy", "IE", "10.5", "0.48", "0", "6.5% transaction fee + 4% + €0.30 payment processing, plus VAT, and the $0.20 listing (€0.18), renewed with each sale; " + AT_HMRC_RATE + "; " + CHECKED_14 + " (etsy.com/legal/fees, Etsy Payments Policy)"),
    checked("Etsy", "US", "9.5", "0.45", "0", "6.5% transaction fee + 3% + $0.25 payment processing, and the $0.20 listing, renewed with each sale; " + CHECKED_14 + " (etsy.com/legal/fees, Etsy Payments Policy)"),
    checked("Etsy", "CA", "10", "0.54", "0", "6.5% transaction fee + 3% + C$0.25 payment processing (4% on international orders) + 0.5% regulatory operating fee, and the $0.20 listing (C$0.29), renewed with each sale; " + AT_HMRC_RATE + "; " + CHECKED_14 + " (etsy.com/legal/fees, Etsy Payments Policy, help 1500011073202)"),
    checked("Etsy", "AU", "9.5", "0.55", "0", "6.5% transaction fee + 3% + A$0.25 payment processing (4% on international orders), and the $0.20 listing (A$0.30), renewed with each sale; " + AT_HMRC_RATE + "; " + CHECKED_14 + " (etsy.com/legal/fees, Etsy Payments Policy)"),
    checked("Etsy", "NZ", "9.5", "0.66", "0", "6.5% transaction fee + 3% + NZ$0.30 payment processing (4% on international orders), and the $0.20 listing (NZ$0.36), renewed with each sale; " + AT_HMRC_RATE + "; " + CHECKED_14 + " (etsy.com/legal/fees, Etsy Payments Policy)"),

    checked("Amazon Handmade", "GB", "12", "0", "0", "Referral fee; " + CHECKED + " on Amazon's UK Handmade page"),
    notAvailable("Amazon Handmade", "IE"),
    checked("Amazon Handmade", "US", "15", "0", "0", "Referral fee, at least $0.30 an item; " + CHECKED_17 + " (sell.amazon.com/programs/handmade)"),
    checked("Amazon Handmade", "CA", "15", "0", "0", "Referral fee; " + CHECKED_17 + " (sell.amazon.ca/programs/handmade)"),
    notAvailable("Amazon Handmade", "AU"),
    notAvailable("Amazon Handmade", "NZ"),

    checked("Amazon", "GB", "15", "0", "0", "Home referral fee: 8% on an item up to £20, 15% above; " + CHECKED + " on Amazon's UK selling fees page"),
    checked("Amazon", "IE", "15", "0", "0", "Referral fee: home 8% on an item up to €20, then 15%; most categories 15%; and €0.99 an item, or €39 a month on the Professional plan; " + CHECKED_17 + " (sellercentral.amazon.ie/welcome/pricing)"),
    checked("Amazon", "US", "15", "0", "0", "Home referral fee; " + CHECKED + " on Amazon's US selling fees page"),
    checked("Amazon", "CA", "15", "0", "0", "Home referral fee; " + CHECKED + " on Amazon's Canada selling fees page"),
    checked("Amazon", "AU", "13", "0", "0", "Home referral fee; " + CHECKED + " on Amazon's Australia selling fees page"),
    notAvailable("Amazon", "NZ", "No Amazon marketplace in New Zealand"),

    // (eBay, checked 2026-11-17: in the UK a private seller pays no final value fee, a business one does; the private row is matched only by its own name.)
    checked("eBay (private seller)", "GB", "0", "0", "0", "A private seller in the UK; " + CHECKED_17 + " (ebay.co.uk help, ids 4822 and 4809)"),
    ...["IE", "US", "CA", "AU", "NZ"].map(country => notAvailable("eBay (private seller)", country, "One rate for every seller here: the eBay row")),
    checked("eBay", "GB", "12.9", "0.40", "0.35", "A business seller: 12.9% + £0.40 an order over £10 (£0.30 up to £10), and the 0.35% regulatory operating fee; Home, Furniture & DIY 11.9%; fees plus VAT; " + CHECKED_14 + " (ebay.co.uk help 4809; rates from 12/02/2026)"),
    checked("eBay", "IE", "11", "0.35", "0.43", "11% up to €1,990 (2% above) + €0.35 an order (€0.05 under €10), and the 0.43% regulatory operating fee; " + CHECKED_14 + " (ebay.ie help 4822)"),
    checked("eBay", "US", "13.6", "0.30", "0", "13.6% + $0.30 an order ($0.40 over $10); " + CHECKED_17 + " (ebay.com seller fees)"),
    checked("eBay", "CA", "13.6", "0.30", "0", "13.6% + C$0.30 an order ($0.40 over $10); " + CHECKED_17 + " (ebay.ca help 4822)"),
    checked("eBay", "AU", "0", "0", "0", "0% up to A$25,000 of sales a year; " + CHECKED_17 + " (ebay.com.au help 4822)"),
    notAvailable("eBay", "NZ", "No eBay site in New Zealand"),

    checked("Not On The High Street", "GB", "25", "0", "0", "25% plus VAT, and a £199 plus VAT joining fee; " + CHECKED_17),
    ...["IE", "US", "CA", "AU", "NZ"].map(country => notAvailable("Not On The High Street", country, "UK sellers only")),

    checked("Folksy", "GB", "6", "0", "0", "6% plus VAT (7.2%), and 15p plus VAT a listing; " + CHECKED_17),
    ...["IE", "US", "CA", "AU", "NZ"].map(country => notAvailable("Folksy", country, "UK sellers only")),

    // (Gumroad prices in US dollars everywhere: $0.80 an order held in each country's currency at HMRC's rate, owner 2026-12-14 11:00 UTC+2.)
    ...([["GB", "0.61"], ["IE", "0.73"], ["US", "0.80"], ["CA", "1.14"], ["AU", "1.19"], ["NZ", "1.46"]] as const).map(([country, fixed]) => checked("Gumroad", country, "12.9", fixed, "0", "10% + $0.50 a direct sale, and card processing 2.9% + $0.30 on top; Discover sales 30% in all" + (country === "US" ? "" : "; " + AT_HMRC_RATE) + "; " + CHECKED_14 + " (gumroad.com help 66)")),

    ...["GB", "IE", "US", "CA", "AU", "NZ"].map(country => checked("Fiverr", country, "20", "0", "0", "20% of the order, in every country; " + CHECKED_17 + " (fiverr.com, Fiverr's own guide)")),

    ...["GB", "IE", "US", "CA", "AU", "NZ"].map(country => checked("Upwork", country, "15", "0", "0", "0% to 15% by plan, 15% the rate to use; " + CHECKED_17 + " (upwork.com/i/pricing)")),

    // (The booking sites and digital platforms joined the marketplaces on 2026-12-22, the Offering cards plan; checked that day against each one's own page.)
    ...["GB", "IE", "US", "CA", "AU", "NZ"].map(country => ["GB", "IE"].includes(country) ? notChecked("Treatwell", country, "A finder's fee on a new client's first booking, its rate not published; repeat bookings free (treatwell.co.uk/partners)") : notAvailable("Treatwell", country)),
    ...["GB", "IE", "US", "CA", "AU", "NZ"].map(country => ["AU", "GB", "US"].includes(country) ? checked("ClassBento", country, "20", "0", "0", "20% of a booking made on the marketplace; " + CHECKED_22 + " (classbento.co.uk/class-booking-system/pricing)") : notAvailable("ClassBento", country)),
    ...["GB", "IE", "US", "CA", "AU", "NZ"].map(country => country !== "CA" ? checked("Airtasker", country, "20", "0", "0", "12.5% to 20% of the task price by the Tasker's tier, plus tax, 20% the rate to use; " + CHECKED_22 + " (support.airtasker.com 200294499)") : notAvailable("Airtasker", country)),
    ...["GB", "IE", "US", "CA", "AU", "NZ"].map(country => country === "AU" ? notChecked("Mad Paws", country) : notAvailable("Mad Paws", country)),
    ...["GB", "IE", "US", "CA", "AU", "NZ"].map(country => country === "GB" ? notChecked("MyTutor", country, "MyTutor sets the tutor's pay for each lesson; no share of a price is published") : notAvailable("MyTutor", country)),
    ...["GB", "IE", "US", "CA", "AU", "NZ"].map(country => checked("Bandcamp", country, "15", "0", "0", "15% on digital items, 10% on physical goods; digital 10% after US$5,000 of sales; " + CHECKED_22 + " (get.bandcamp.help, What are Bandcamp's fees)")),
    ...["GB", "IE", "US", "CA", "AU", "NZ"].map(country => checked("Leanpub", country, "20", "0", "0", "Authors keep 80% from US$7.99, 80% minus 50 cents below it; " + CHECKED_22 + " (leanpub.com/help, product pricing)")),
    ...["GB", "IE", "US", "CA", "AU", "NZ"].map(country => notChecked("Steam", country)),
    ...["GB", "IE", "US", "CA", "AU", "NZ"].map(country => notChecked("CGTrader", country)),
    ...["GB", "IE", "US", "CA", "AU", "NZ"].map(country => notChecked("Vimeo On Demand", country)),
    // (THE APP STORES (owner, 2026-12-22 22:16 UTC+2): 15% for a small developer, Apple's Small Business Program under US$1M a year, Google Play on the first US$1M
    // a year; subscriptions 15% too.)
    ...["GB", "IE", "US", "CA", "AU", "NZ"].map(country => checked("Apple App Store", country, "15", "0", "0", "15% in the App Store Small Business Program (under US$1M a year; 30% above it); " + CHECKED_22 + " (developer.apple.com, App Store Small Business Program)")),
    ...["GB", "IE", "US", "CA", "AU", "NZ"].map(country => checked("Google Play", country, "15", "0", "0", "15% on the first US$1M of earnings a year, 30% above it; subscriptions 15%; " + CHECKED_22 + " (Google Play Console help, service fees)")),
    ...["GB", "IE", "US", "CA", "AU", "NZ"].map(country => checked("Substack", country, "10", "0", "0", "10% of paid subscriptions, and Stripe's card fee and 0.5% billing fee on top; " + CHECKED_22 + " (faq.substack.com, paid subscriptions)")),

    checked("TikTok Shop", "GB", "9", "0", "0", "9% including VAT, varying by category; " + CHECKED_17),
    checked("TikTok Shop", "IE", "9", "0", "0", "9% from 08/01/2026 (7% in some categories); " + CHECKED_14 + " (TikTok Shop seller notice, via ChannelX 12/2025)"),
    checked("TikTok Shop", "US", "6", "0", "0", "6% for home categories; " + CHECKED_17),
    notAvailable("TikTok Shop", "CA"),
    notAvailable("TikTok Shop", "AU"),
    notAvailable("TikTok Shop", "NZ"),

    // (THE MARKETPLACES K1 ADDED (owner's go 2026-12-23 20:37 UTC+2), each checked that day on its own pages; a share the platform does not publish, or sets
    // seller by seller, is left not checked with what the page says, and that marketplace is not offered until it is (Marketplaces.ts, feeChecked).)
    ...SIX.map(country => notChecked("Wolf & Badger", country, "A commission set in each brand's dashboard and a monthly or yearly membership; no rate is published (wolfandbadger.com, Terms & Conditions for Sellers)")),
    ...SIX.map(country => country === "GB" ? notChecked("OnBuy", country, "A sales fee by category, shown before each sale, and a plan from £25 a month; no single rate is published (onbuy.com seller fees)") : notAvailable("OnBuy", country, "UK sellers only")),
    ...SIX.map(country => country === "NZ" ? checked("Trade Me", country, "7.9", "0", "0", "In-trade sellers: 5.9% to 11.9% of the item and shipping price by category (max NZ$499), 7.9% the rate to use; casual sellers pay none since 10/03/2026; " + CHECKED_23 + " (help.trademe.co.nz, Marketplace fees)") : notAvailable("Trade Me", country)),
    ...SIX.map(country => country === "NZ" ? notAvailable("Faire", country) : checked("Faire", country, "15", "0", "0", "15% of a marketplace order" + (["US", "CA"].includes(country) ? "" : ", 25% on a first order from a new retailer (a 10% referral fee outside North America)") + "; 0% on Faire Direct orders; " + CHECKED_23 + " (faire.com support 360040446591)")),
    ...SIX.map(country => checked("Envato", country, "50", "0", "0", "An author fee of 50% of the item price; " + CHECKED_23 + " (help.author.envato.com 360000472943)")),
    ...SIX.map(country => checked("Creative Market", country, "50", "0", "0", "Shops earn 50% of the list price by default (rates vary by shop); " + CHECKED_23 + " (support.creativemarket.com 201193714)")),
    ...SIX.map(country => notChecked("Redbubble", country, "The artist sets a margin over Redbubble's base price (10% by default): no share of the price is taken (help.redbubble.com 202270799)")),
    ...SIX.map(country => checked("Amazon KDP", country, "30", "0", "0", "70% royalty on ebooks in the 70% price range, less delivery costs (35% otherwise); " + CHECKED_23 + " (kdp.amazon.com help G200644210)")),
    ...SIX.map(country => checked("Apple Books", country, "30", "0", "0", "70% royalty on every ebook, whatever its price; " + CHECKED_23 + " (authors.apple.com)")),
    ...SIX.map(country => checked("Kobo", country, "30", "0", "0", "70% of the list price from US$2.99, 45% below it; " + CHECKED_23 + " (kobowritinglife.zendesk.com 360058976032)")),
    ...SIX.map(country => checked("itch.io", country, "10", "0", "0", "10% by default; the creator can set any share; " + CHECKED_23 + " (itch.io, Open revenue sharing)")),
    ...SIX.map(country => checked("Udemy", country, "63", "0", "0", "Instructors earn 37% of sales Udemy brings, 97% of sales from their own coupons and links; 63% the rate to use; " + CHECKED_23 + " (teach.udemy.com, business terms update, from 3 May 2021)")),
    ...SIX.map(country => notChecked("Skillshare", country, "Teachers are paid from members' subscriptions by minutes watched: no share of a price (help.skillshare.com)")),
    ...SIX.map(country => notChecked("Domestika", country, "Domestika makes the course with the teacher; no share is published (domestika.org/teachers)")),
    ...SIX.map(country => ["GB", "IE"].includes(country) ? checked("Tes", country, "40", "0", "0", "Authors earn 60% of the price before VAT (Bronze, under £1,000 of sales in 12 months), 70% Silver, 80% Gold; 40% the rate to use; " + CHECKED_23 + " (tes.com, Selling resources FAQ)") : notAvailable("Tes", country)),
    // (Teachers Pay Teachers prices in US dollars: $0.30 a resource held in each country's currency at HMRC's rate.)
    ...SIX.map(country => ["GB", "IE"].includes(country) ? notAvailable("Teachers Pay Teachers", country) : checked("Teachers Pay Teachers", country, "45", ({ US: "0.30", CA: "0.43", AU: "0.45", NZ: "0.55" } as Record<string, string>)[country], "0", "Basic sellers earn 55% and pay $0.30 a resource (Exclusive, $59.95 a year: 77.5%); " + CHECKED_23 + (country === "US" ? "" : ", " + AT_HMRC_RATE) + " (teacherspayteachers.com, Become a seller)")),
    ...SIX.map(country => checked("Eventbrite", country, "0", "0", "0", "Ticketing fees are paid by the ticket buyer by default (" + ({ GB: "6.95% + £0.59", IE: "5.9% + €0.79", US: "3.7% + $1.79, and 2.9% processing", CA: "3.5% + C$1.29, and 2.9% processing", AU: "5.35% + A$1.19", NZ: "4.2% + NZ$0.55, and 2.4% processing" } as Record<string, string>)[country] + " a ticket) unless the organiser absorbs them; " + CHECKED_23 + " (support.eventbrite.com 34868013324818)")),
    ...SIX.map(country => checked("Airbnb Services & Experiences", country, "20", "0", "0", "20% of an experience's price; services 15% (at least US$6); " + CHECKED_23 + " (airbnb.com help 3164)")),
    ...SIX.map(country => checked("Preply", country, "33", "0", "0", "100% of a new student's trial lesson, then 33% to 18% by hours taught, 33% the rate to use; " + CHECKED_23 + " (help.preply.com 4171383)")),
    ...SIX.map(country => country === "GB" ? checked("PeoplePerHour", country, "20", "0", "0", "20% below £250 billed to a buyer, 7.5% to £5,000, 3.5% above, plus VAT; " + CHECKED_23 + " (support.peopleperhour.com 205218337)") : notAvailable("PeoplePerHour", country)),
    ...SIX.map(country => checked("Freelancer.com", country, "10", "0", "0", "10% of a project (at least US$5 a fixed-price project); " + CHECKED_23 + " (freelancer.com/feesandcharges)")),
    ...SIX.map(country => ["GB", "US", "CA"].includes(country) ? checked("TaskRabbit", country, "0", "0", "0", "Taskers keep 100% of the hourly rate they set; the service fee is added to the client's price; " + CHECKED_23 + " (taskrabbit.com, How pricing works; support.taskrabbit.com 204411610)") : notAvailable("TaskRabbit", country)),
    ...SIX.map(country => checked("Fresha", country, "20", "0", "0", "20% of a new client's first appointment booked through the marketplace (at least US$6), once; repeat visits free; " + CHECKED_23 + " (fresha.com/pricing)")),
    ...SIX.map(country => ["GB", "IE"].includes(country) ? checked("Rover", country, "15", "0", "0", "Sitters keep 85% of each booking; " + CHECKED_23 + (country === "GB" ? " (support-uk.rover.com 360000909143)" : " (support-ie.rover.com 31490410193044)"))
        : ["US", "CA"].includes(country) ? checked("Rover", country, "20", "0", "0", "A 20% service fee a booking (some sitters are in a pilot with other fees); " + CHECKED_23 + (country === "US" ? " (support.rover.com 205385304)" : " (support-ca.rover.com 360037446911)")) : notAvailable("Rover", country)),
    ...SIX.map(country => ["GB", "AU", "NZ"].includes(country) ? checked("Pawshake", country, "19", "0", "0", "19% of the booking; " + CHECKED_23 + " (pawshake.co.uk/payment-policy)") : notAvailable("Pawshake", country)),

    notAvailable("Meta checkout", "GB", "Instagram and Facebook Shops send buyers to the seller's own store: Meta charges no selling fee"),
    notAvailable("Meta checkout", "IE"),
    notChecked("Meta checkout", "US", "Checkout moved to the seller's website in 2025"),
    notAvailable("Meta checkout", "CA", "Instagram and Facebook Shops send buyers to the seller's own store: Meta charges no selling fee"),
    notAvailable("Meta checkout", "AU", "Instagram and Facebook Shops send buyers to the seller's own store: Meta charges no selling fee"),
    notAvailable("Meta checkout", "NZ"),

    notAvailable("Wolt", "GB"),
    notAvailable("Wolt", "IE"),
    notAvailable("Wolt", "US"),
    notAvailable("Wolt", "CA"),
    notAvailable("Wolt", "AU"),
    notAvailable("Wolt", "NZ")
];
