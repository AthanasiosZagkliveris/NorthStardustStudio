# 2. Card structure: what the user can reach in each card, and why

Status: **current design**, written 2026-10-14. One entry for each card layout of the Foundation: its path, the row-by-row table of what the user can reach, and what happens behind the scenes. The part from "Channel cards" describes how channel-made cards would look; the text says where a part is a proposal. Which groups could link (the two Tasks) is a proposal in the archive (`14-archive/archive.md`). The headings are the Part F of Foundation 1, which points here, and keep their names. The catalogue tool (`tools/scripts/catalogue/load.mjs`) reads this document: the variants and rows below become the structure tables (Records 4) and the catalogue record (Records 3), so the table and heading shapes must not change without changing the tool.

Related: Foundation 1 (the rest of the current design; Part G is the access by type), Records 3 and 4 (generated from this), Design 4 (the shared components), the archived proposal `14-archive/archive.md` (which groups could link to which).

**Cards of questions.** The Segment card and the Profile card ask choice questions in sections, subsections and questions instead of a table of rows by group; they are not in the tables below. The questions are in Questions 12 (the Segment) and 36 (the Profile); the pattern a card of questions follows (width, content line, three levels, the Note that ends each part, the audit `npm run check:card`) is in `docs/08-design/02-layout-rules.md`, section 8 ("A floating card of questions"); the parts they are drawn with are in Design 4.

<!-- generated:in-force -->

**The cards at a glance** (written from this document by `npm run docs:in-force`): each card's entry, by its place.

- [Display rules](#display-rules).
- [The order of rows, the same on every card](#the-order-of-rows-the-same-on-every-card).
- [Infrastructure](#infrastructure): [Resources](#resources), [Category: Workspace](#category-workspace), [Category: Utilities](#category-utilities), [Category: Workstation](#category-workstation), [Category: Equipment](#category-equipment), [Category: Vehicles](#category-vehicles), [Category: Digital Infrastructure](#category-digital-infrastructure), [Category: Materials & Inventory](#category-materials--inventory), [Category: Documents & Rights](#category-documents--rights), [Category: Human Resources](#category-human-resources), [Activities](#activities), [Partners](#partners), [Suppliers](#suppliers).
- [Offering](#offering): [Resources](#resources-1), [Category: Workspace](#category-workspace-1), [Category: Utilities](#category-utilities-1), [Category: Workstation](#category-workstation-1), [Category: Equipment](#category-equipment-1), [Category: Vehicles](#category-vehicles-1), [Category: Digital Infrastructure](#category-digital-infrastructure-1), [Category: Materials & Inventory](#category-materials--inventory-1), [Category: Documents & Rights](#category-documents--rights-1), [Category: Human Resources](#category-human-resources-1), [Activities](#activities-1), [Partners](#partners-1), [Suppliers](#suppliers-1).
- [Channel cards](#channel-cards): [How a channel-made card looks in the app](#how-a-channel-made-card-looks-in-the-app), [What the templates below would add](#what-the-templates-below-would-add).
- [Legal Entity expense card](#legal-entity-expense-card).
- [Points to decide](#points-to-decide).

<!-- /generated:in-force -->

## Contents

- [Display rules](#display-rules) and [The order of rows, the same on every card](#order-of-rows)
- [Infrastructure](#infrastructure): Resources by category (Workspace, Utilities, Workstation, Equipment, Vehicles, Digital Infrastructure, Materials & Inventory, Documents & Rights, Human Resources), Activities, Partners, Suppliers
- [Offering](#offering): the same four parts for the Offering place
- [Channel cards](#channel-cards)
- [Legal Entity expense card](#legal-entity-expense-card)
- [Points to decide](#points-to-decide)

## Part F. Card structure: what the user can reach in each card, and why

Each card is described on its own, by place, section, category and group, from the top row to the bottom row.

> **How to read an entry.** The title gives the path. The help text of the group (the "i" text) is in Part D, section 3 (column "What the user writes") and is not repeated here. The strip gives the frequencies, extras and links. In the table, one row is one line of the card on screen, and the fields that sit side by side on that line are listed together, left to right. **Field** is the element of the row; **Label shown** is the text written beside it on the card. **Action** is what the user does (type, select, tick, pick a date, click, or none). **Function** is the control (text box, dropdown, number box, Calendar, checkbox, button, read-only text). **Status** is coloured: **Required** (red) means the user has to act (type, select) to complete the card; **Optional** (orange) means the card is complete without it; **Automatic** (green) means the app fills it, so the user does nothing; a **Button** (grey) is an action and is neither required nor optional. A field that appears only in some cases says so in its description. **General rule:** a dropdown with only one option is not a dropdown: the option is shown as text (Group, Frequency). A Frequency of One-time is implied and is not shown at all. Below each table, **Behind the scenes** shows the behaviour and cost nature the engine gives the card; they are hidden from the user and estimated from the rules. A card linked to another by choosing it from a dropdown shows the link symbol 🔗 beside the name; a card generated by another card has no symbol, and its name is the link. A link is never required.

<a id="display-rules"></a>

### Display rules

- **Links.** A card connected to another by choosing it from a dropdown shows the link symbol beside the choice. A card generated by another card (a channel-made card, an activity made from a status) has no symbol: its name turns into the link.
- **Tooltips** appear above the icon they belong to by default.
- **Numbers** align to the right, and most of all in tables. In a table of costs the currency is written once, in the header of the column, not in every row.
- **All Tiles** hides the completed activities by default; the Completed status filter shows them.
- **Categories and groups** are fixed lists: there is no “Other…” to add a new one. “Other…” remains only where it creates a card (a supplier or partner name, an activity).
- **A dropdown with one option** is shown as text, not as a dropdown.
- **The groups a resource lists** (owner, 2026-12-27 15:57 UTC+2, “If there is no connection I do not see the reason to be in their list”). A resource’s Partners & Suppliers status lists only the groups that connect to it, most likely first. A resource with none offers no Partners & Suppliers status. A card chosen before in another group keeps its group in the list. The one owner of the list is `RESOURCE_SUPPLIER_GROUPS` in `src/framework/engine/capability/partnerGroups.ts`.
    - Infrastructure: Premises: Property, Vehicles & Facilities, Technical Support. Premises Utilities: Property, Vehicles & Facilities. Furniture & Fittings: Goods & Equipment, Technical Support. Devices & Tools: Goods & Equipment, Technical Support, Creative & IT Services. Company Vehicles: Property, Vehicles & Facilities, Goods & Equipment, Technical Support. Vehicle Running Costs: Goods & Equipment. Software & Web: Business Services, Creative & IT Services. Cloud & Security: Creative & IT Services, Business Services. Business Consumables: Goods & Equipment. Insurances: Business Services. Licences: Creative & IT Services, Business Services. Certificates: Technical Support, Business Services, Alliances & Networks. Tickets & Trip Costs: Business Services. Admin Team: Business Services.
    - Offering: Site Hire: Venues & Organisers. Workshop & Storage: Landlords, Leasing & Warehouses, Logistics & Fulfilment. Process Utilities: Landlords, Leasing & Warehouses. Fixtures & Displays: Contractors & Advisers. Production Machinery: Contractors & Advisers. Devices & Tools: Platforms & Payments, Contractors & Advisers. Delivery Vehicles: Landlords, Leasing & Warehouses. Delivery Running Costs: Landlords, Leasing & Warehouses. Sales & Delivery Tools: Platforms & Payments. Platforms & APIs: Platforms & Payments. Materials & Stock: Producers & Wholesalers, Logistics & Fulfilment. Licences: Contractors & Advisers, Accreditation Bodies. Royalties: Revenue Partners. Certificates: Accreditation Bodies, Contractors & Advisers. Insurances: Logistics & Fulfilment. Tickets & Trip Costs: Venues & Organisers. Delivery Team: Contractors & Advisers, Revenue Partners.
    - Every group connects to at least one resource, except Agencies & Influencers, which sells promotion that no resource holds (owner, 2026-12-27 16:50 UTC+2, his pick of the four links).

<a id="order-of-rows"></a>

### The order of rows, the same on every card

| # | Row | What it holds |
|---|---|---|
| 1 | Head | The number, the name and × |
| 2 | Start date and End date | Two Calendars, side by side, straight after the name (founders: Start date only) |
| 3 | Category | Dropdown |
| 4 | Group | A dropdown, or the group name as text when there is only one |
| 5 | Status and + | The status dropdown with the + button, on one row (resources) |
| 6 | Link rows | Under the status: Category, Group and Name of a partner or supplier (or Rent, or Activity), each followed by the link symbol. A further status adds the same rows |
| 7 | Group-specific rows | Cost option and billing type |
| 8 | The cost row | Qty, Price, Currency, Frequency, Unit, side by side |
| 9 | Allowance | People cards only |
| 10 | Payment in stages | When the Frequency is Per project: the tick box, the plan and its lines |
| 11 | Group-specific rows (lower) | Rate override, amortisation period, useful life, warranty |
| 12 | Extras | One row for each, all optional |
| 13 | Notes | Optional notes, each with an automatic record date and time and an Add Date button |
| 14 | Linked to (offerings) | Required on a card of the Offering place |

<a id="infrastructure"></a>

### Infrastructure

#### Resources

#### Category: Workspace

##### Infrastructure > Resources > Workspace > Premises

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| One-time | Commercial property tax (when bought); Service charge (when bought) | a rented space uses the status Partners & Suppliers with a supplier in Property, Vehicles & Facilities, which holds the rent and its extras; an Insurances card is generated |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Workspace. Changing it moves the card | Places the card in its tile |
| 4 | Group | Premises | None | Subtitle (text) | Automatic | “Premises”, shown directly under the Category | A dropdown with one option is not used |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Rent; Activity; Buy. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Rent<br>Link symbol | Rent<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Rent:** Shown when the status is Rent. Opens or creates a card only in Property, Vehicles & Facilities; its card holds the rent and its extras<br>**Link symbol:** Beside the chosen name; a click opens the card | A rented space or vehicle is a supplier's service |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Price<br>Currency | Price<br>(none) | Type<br>Select | Number box (decimal)<br>Searchable dropdown, no label | Required / Automatic | **Price:** Shown when the status is Buy. A purchase, priced One-time. For Rent the price is on the supplier's card<br>**Currency:** The user may change it. The organisation's currency by default | One line. A card without a price is incomplete: red glow, left out of every total. The Frequency One-time is implied, so it is not shown |
| 10 | Extra: Commercial property tax (when bought) | Commercial property tax (when bought) | Tick, then type | Checkbox and number box | Optional | The local tax on commercial premises: the assessed value times a rate (frequency Annually) | It depends on this one card, so it sits here |
| 11 | Extra: Service charge (when bought) | Service charge (when bought) | Tick, then type | Checkbox and number box | Optional | Shared services of a shared building (frequency Monthly) | It depends on this one card, so it sits here |
| 12 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| One-time | Step | CapEx at or above the capitalisation limit; OpEx below it | CapEx at or above the capitalisation limit; Start-up expense below it |

Rented (status Partners & Suppliers): the cost sits on the supplier's card. Bought (status Costs): a one-time purchase, CapEx.

#### Category: Utilities

##### Infrastructure > Resources > Utilities > Premises Utilities

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Monthly | None | Premises |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Utilities. Changing it moves the card | Places the card in its tile |
| 4 | Group | Premises Utilities | None | Subtitle (text) | Automatic | “Premises Utilities”, shown directly under the Category | A dropdown with one option is not used |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Qty<br>Price<br>Currency<br>Frequency | Qty<br>Price<br>(none)<br>Monthly | Type<br>Type<br>Select<br>None (shown) | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Read-only text | Optional / Required / Automatic / Automatic | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Monthly. A list with one option is shown as text | One line. A card without a price is incomplete: red glow, left out of every total |
| 10 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Monthly | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |

#### Category: Workstation

##### Infrastructure > Resources > Workstation > Furniture & Fittings

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Per unit | None | Goods & Equipment (Supplier) |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Workstation. Changing it moves the card | Places the card in its tile |
| 4 | Group | Furniture & Fittings | None | Subtitle (text) | Automatic | “Furniture & Fittings”, shown directly under the Category | A dropdown with one option is not used |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Qty<br>Price<br>Currency<br>Frequency<br>Unit | Qty<br>Price<br>(none)<br>Per unit<br>(none) | Type<br>Type<br>Select<br>None (shown)<br>Select | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Read-only text<br>Dropdown, no label | Optional / Required / Automatic / Automatic / Required | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Per unit. A list with one option is shown as text<br>**Unit:** Shown when Frequency is Per unit. item, set, unit. The list follows the group and always includes “unit” | One line. A card without a price is incomplete: red glow, left out of every total |
| 10 | Useful life | Useful life | Type | Number box (years) | Optional | Shown when the status is Costs and the price of one unit, with its linked services, is at or above the capitalisation limit. It is how long the asset stays useful to the business, not how long it lasts. Prefilled with the default of the group from Settings; the user may change it. Depreciation starts when the asset is ready for use | Feeds the depreciation line |
| 11 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Per unit | Step (a purchase: Qty × unit price) | CapEx when the price of one unit is at or above the capitalisation limit; OpEx below it | CapEx when the price of one unit is at or above the capitalisation limit; Start-up expense below it |

**Depreciation:** Starts at the Opening Date for an asset bought before it, and in the month the asset is installed and ready to run for an asset bought after it. It lands in OpEx, because the asset is not related to an offering.

#### Category: Equipment

##### Infrastructure > Resources > Equipment > Devices & Tools

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Per unit, Monthly | None | Goods & Equipment |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Equipment. Changing it moves the card | Places the card in its tile |
| 4 | Group | Devices & Tools | None | Subtitle (text) | Automatic | “Devices & Tools”, shown directly under the Category | A dropdown with one option is not used |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Qty<br>Price<br>Currency<br>Frequency<br>Unit | Qty<br>Price<br>(none)<br>Frequency<br>(none) | Type<br>Type<br>Select<br>Select<br>Select | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Dropdown<br>Dropdown, no label | Optional / Required / Automatic / Required / Required | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Shown when the status is Costs. Per unit (purchase), Monthly (lease)<br>**Unit:** Shown when Frequency is Per unit. item, set, unit. The list follows the group and always includes “unit” | One line. A card without a price is incomplete: red glow, left out of every total |
| 10 | Useful life | Useful life | Type | Number box (years) | Optional | Shown when the status is Costs and the price of one unit, with its linked services, is at or above the capitalisation limit. It is how long the asset stays useful to the business, not how long it lasts. Prefilled with the default of the group from Settings; the user may change it. Depreciation starts when the asset is ready for use | Feeds the depreciation line |
| 11 | Warranty<br>Warranty until | Warranty<br>(none) | Tick<br>Pick a date | Checkbox<br>Calendar, no label | Optional / Optional | **Warranty:** Information only: it locks nothing<br>**Warranty until:** Appears next to the checkbox when it is ticked | Shows how long the warranty lasts |
| 12 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Per unit | Step (a purchase: Qty × unit price) | CapEx when the price of one unit is at or above the capitalisation limit; OpEx below it | CapEx when the price of one unit is at or above the capitalisation limit; Start-up expense below it |
| Monthly | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |

**Depreciation:** Starts at the Opening Date for an asset bought before it, and in the month the asset is installed and ready to run for an asset bought after it. It lands in OpEx, because the asset is not related to an offering.

#### Category: Vehicles

##### Infrastructure > Resources > Vehicles > Company Vehicles

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Per unit | Road tax (when bought) | a leased vehicle uses the status Partners & Suppliers with a supplier in Property, Vehicles & Facilities, which holds the lease; an Insurances card is generated |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Vehicles. Changing it moves the card | Places the card in its tile |
| 4 | Group | Group | Select | Dropdown | Required | Company Vehicles, Vehicle Running Costs | The group sets the defaults of the card |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Rent; Activity; Buy. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Rent<br>Link symbol | Rent<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Rent:** Shown when the status is Rent. Opens or creates a card only in Property, Vehicles & Facilities; its card holds the rent and its extras<br>**Link symbol:** Beside the chosen name; a click opens the card | A rented space or vehicle is a supplier's service |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Qty<br>Price<br>Currency<br>Frequency<br>Unit | Qty<br>Price<br>(none)<br>Per unit<br>vehicle | Type<br>Type<br>Select<br>None (shown)<br>None (shown) | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Read-only text<br>Read-only text | Optional / Required / Automatic / Automatic / Automatic | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Buy. A purchase, priced Per unit. For Rent the price is on the supplier's card<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Per unit. A list with one option is shown as text<br>**Unit:** vehicle. Shown when Frequency is Per unit; one option besides “unit”, so it is text | One line. A card without a price is incomplete: red glow, left out of every total |
| 10 | Useful life | Useful life | Type | Number box (years) | Optional | Shown when the status is Costs and the price of one unit, with its linked services, is at or above the capitalisation limit. It is how long the asset stays useful to the business, not how long it lasts. Prefilled with the default of the group from Settings; the user may change it. Depreciation starts when the asset is ready for use | Feeds the depreciation line |
| 11 | Extra: Road tax (when bought) | Road tax (when bought) | Tick, then type | Checkbox and number box | Optional | The yearly tax for using the vehicle; when leased it is on the supplier's card (frequency Annually) | It depends on this one card, so it sits here |
| 12 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Per unit | Step (a purchase: Qty × unit price) | CapEx when the price of one unit is at or above the capitalisation limit; OpEx below it | CapEx when the price of one unit is at or above the capitalisation limit; Start-up expense below it |

**Depreciation:** Starts at the Opening Date for an asset bought before it, and in the month the asset is installed and ready to run for an asset bought after it. It lands in OpEx, because the asset is not related to an offering.

Leased (status Partners & Suppliers): the cost sits on the supplier's card, as a rent does. Bought (status Costs): a purchase priced per unit.

##### Infrastructure > Resources > Vehicles > Vehicle Running Costs

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Per unit, Monthly | None | the vehicle |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Vehicles. Changing it moves the card | Places the card in its tile |
| 4 | Group | Group | Select | Dropdown | Required | Company Vehicles, Vehicle Running Costs | The group sets the defaults of the card |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Qty<br>Price<br>Currency<br>Frequency<br>Unit | Qty<br>Price<br>(none)<br>Frequency<br>(none) | Type<br>Type<br>Select<br>Select<br>Select | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Dropdown<br>Dropdown, no label | Optional / Required / Automatic / Required / Required | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Shown when the status is Costs. Per unit, Monthly<br>**Unit:** Shown when Frequency is Per unit. km, litre, kWh, bill, unit. The list follows the group and always includes “unit” | One line. A card without a price is incomplete: red glow, left out of every total |
| 10 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Per unit | Variable | OpEx (a company running cost, not related to an offering) | Startup Expense (one-time): written off, never capitalised |
| Monthly | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |

#### Category: Digital Infrastructure

##### Infrastructure > Resources > Digital Infrastructure > Software & Web

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Per unit, Monthly, Annually | None | Creative & IT Services for building |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Digital Infrastructure. Changing it moves the card | Places the card in its tile |
| 4 | Group | Group | Select | Dropdown | Required | Software & Web, Cloud & Security | The group sets the defaults of the card |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Qty<br>Price<br>Currency<br>Frequency<br>Unit | Qty<br>Price<br>(none)<br>Frequency<br>(none) | Type<br>Type<br>Select<br>Select<br>Select | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Dropdown<br>Dropdown, no label | Optional / Required / Automatic / Required / Required | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Shown when the status is Costs. Per unit (a licence or seat bought once or per period), Monthly, Annually<br>**Unit:** Shown when Frequency is Per unit. seat, licence, user, unit. The list follows the group and always includes “unit” | One line. A card without a price is incomplete: red glow, left out of every total |
| 10 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Per unit | Variable | OpEx (a company running cost, not related to an offering) | Startup Expense (one-time): written off, never capitalised |
| Monthly | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |
| Annually | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |

##### Infrastructure > Resources > Digital Infrastructure > Cloud & Security

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Monthly | None | Software & Web |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Digital Infrastructure. Changing it moves the card | Places the card in its tile |
| 4 | Group | Group | Select | Dropdown | Required | Software & Web, Cloud & Security | The group sets the defaults of the card |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Qty<br>Price<br>Currency<br>Frequency | Qty<br>Price<br>(none)<br>Monthly | Type<br>Type<br>Select<br>None (shown) | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Read-only text | Optional / Required / Automatic / Automatic | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Monthly. A list with one option is shown as text | One line. A card without a price is incomplete: red glow, left out of every total |
| 10 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Monthly | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |

#### Category: Materials & Inventory

##### Infrastructure > Resources > Materials & Inventory > Business Consumables

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Monthly, Per unit | None | Goods & Equipment |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Materials & Inventory. Changing it moves the card | Places the card in its tile |
| 4 | Group | Business Consumables | None | Subtitle (text) | Automatic | “Business Consumables”, shown directly under the Category | A dropdown with one option is not used |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Qty<br>Price<br>Currency<br>Frequency<br>Unit | Qty<br>Price<br>(none)<br>Frequency<br>(none) | Type<br>Type<br>Select<br>Select<br>Select | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Dropdown<br>Dropdown, no label | Optional / Required / Automatic / Required / Required | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Shown when the status is Costs. Monthly, Per unit<br>**Unit:** Shown when Frequency is Per unit. box, kg, litre, bill, unit. The list follows the group and always includes “unit” | One line. A card without a price is incomplete: red glow, left out of every total |
| 10 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Monthly | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |
| Per unit | Variable | OpEx (a company running cost, not related to an offering) | Startup Expense (one-time): written off, never capitalised |

#### Category: Documents & Rights

##### Infrastructure > Resources > Documents & Rights > Insurances

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Annually, Monthly | Cost option and billing type | Generated by vehicles, premises and assets; the insurer is a Business Services supplier |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** The renewal date of the policy | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Documents & Rights. Changing it moves the card | Places the card in its tile |
| 4 | Group | Group | Select | Dropdown | Required | Insurances, Licences, Certificates, Tickets & Trip Costs | The group sets the defaults of the card |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Cost option | Cost option | Select | Dropdown | Required | **Cost option:** Commercial property & liability (Fixed amount); Key-person or employee health (Fixed amount per employee, a calculated OpEx line) The option locks the Frequency, which says how it is charged (change 8) | One choice routes the cost |
| 10 | Qty<br>Price<br>Currency<br>Frequency | Qty<br>Price<br>(none)<br>Frequency | Type<br>Type<br>Select<br>Select | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Dropdown | Optional / Required / Automatic / Required | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Shown when the status is Costs. Annually, Monthly | One line. A card without a price is incomplete: red glow, left out of every total |
| 11 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** The cover limit, the grade (mandatory, recommended, optional) and any other detail may be written here. The insurer is added with +, as a Business Services supplier<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Annually | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |
| Monthly | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |

##### Infrastructure > Resources > Documents & Rights > Licences

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| One-time, Annually, Per unit | Cost option and billing type | Software & Web, Creative & IT Services |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Documents & Rights. Changing it moves the card | Places the card in its tile |
| 4 | Group | Group | Select | Dropdown | Required | Insurances, Licences, Certificates, Tickets & Trip Costs | The group sets the defaults of the card |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Cost option | Cost option | Select | Dropdown | Required | **Cost option:** Initial permit (Lump sum); Annual renewal, music rights, municipal taxes (Fixed amount) The option locks the Frequency, which says how it is charged (change 8) | One choice routes the cost |
| 10 | Qty<br>Price<br>Currency<br>Frequency<br>Unit | Qty<br>Price<br>(none)<br>Frequency<br>(none) | Type<br>Type<br>Select<br>Select<br>Select | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Dropdown<br>Dropdown, no label | Optional / Required / Automatic / Required / Required | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Shown when the status is Costs. One-time, Annually, Per unit<br>**Unit:** Shown when Frequency is Per unit. seat, licence, user, unit. The list follows the group and always includes “unit” | One line. A card without a price is incomplete: red glow, left out of every total |
| 11 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| One-time | Step | One-time OpEx (an initial permit) | Startup Expense (one-time): written off, never capitalised |
| Annually | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |
| Per unit | Variable | OpEx (a company running cost, not related to an offering) | Startup Expense (one-time): written off, never capitalised |

##### Infrastructure > Resources > Documents & Rights > Certificates

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| One-time, Annually | None | Technical Support for inspections. Inputs: issued by, valid until, outcome |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** The date the document expires | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Documents & Rights. Changing it moves the card | Places the card in its tile |
| 4 | Group | Group | Select | Dropdown | Required | Insurances, Licences, Certificates, Tickets & Trip Costs | The group sets the defaults of the card |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Qty<br>Price<br>Currency<br>Frequency | Qty<br>Price<br>(none)<br>Frequency | Type<br>Type<br>Select<br>Select | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Dropdown | Optional / Required / Automatic / Required | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Shown when the status is Costs. One-time, Annually | One line. A card without a price is incomplete: red glow, left out of every total |
| 10 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** The outcome (certificate, test report, permit) and any other detail may be written here. The issuing body or inspector is added with +, as a supplier<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| One-time | Step | OpEx (a company running cost, not related to an offering) | Startup Expense (one-time): written off, never capitalised |
| Annually | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |

##### Infrastructure > Resources > Documents & Rights > Tickets & Trip Costs

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Per unit, Per project | None | Travel for the whole company, with tolls and parking |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Documents & Rights. Changing it moves the card | Places the card in its tile |
| 4 | Group | Group | Select | Dropdown | Required | Insurances, Licences, Certificates, Tickets & Trip Costs | The group sets the defaults of the card |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Qty<br>Price<br>Currency<br>Frequency<br>Unit | Qty<br>Price<br>(none)<br>Frequency<br>(none) | Type<br>Type<br>Select<br>Select<br>Select | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Dropdown<br>Dropdown, no label | Optional / Required / Automatic / Required / Required | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Shown when the status is Costs. Per unit, Per project<br>**Unit:** Shown when Frequency is Per unit. trip, ticket, night, person, unit. The list follows the group and always includes “unit” | One line. A card without a price is incomplete: red glow, left out of every total |
| 10 | Payment Plan<br>Plan | Payment Plan<br>(none) | Tick<br>Select | Checkbox<br>Dropdown, no label | Optional / Required | **Payment Plan:** Shown when the Frequency is Per project. Unticked means paid in full. Ticking it opens the plan<br>**Plan:** Shown when ticked: Deposit & Balance; Instalments; Milestones | It decides when the cash leaves, not the cost |
| 11 | Deposit %<br>Balance date | Deposit %<br>Balance date | Type<br>Pick a date | Number box (%)<br>Calendar | Required / Required | **Deposit %:** Shown for Deposit & Balance. The share paid at the Start date; the rest is the balance<br>**Balance date:** Shown for Deposit & Balance. Defaults to the End date; it can be any date, for example a stage | Two dates: the first is the Start date |
| 12 | Instalments<br>Instalment lines | Instalments<br>Instalment lines | Type<br>Pick a date | Number box (whole numbers)<br>Calendars and number boxes | Required / Automatic | **Instalments:** Shown for Instalments. The number of fixed payments between the Start and End dates; both dates are needed<br>**Instalment lines:** The app sets equal dates and amounts; the user may move the dates and edit or round the amounts | Equal payments over the period, adjustable |
| 13 | Milestone<br>Milestone %<br>Milestone date<br>+ | Milestone<br>Milestone %<br>Milestone date<br>+ | Type<br>Type<br>Pick a date<br>Click | Text box<br>Number box (%)<br>Calendar<br>Button | Required / Required / Required / Button | **Milestone:** Shown for Milestones. The title of a stage; more detail goes in the Description<br>**Milestone %:** The share paid at this stage<br>**Milestone date:** Set by the user, beside the %<br>**+:** Adds another milestone, until the total is 100% | Payment tied to stages of the work |
| 14 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Per unit | Variable | OpEx (a company running cost, not related to an offering) | Startup Expense (one-time): written off, never capitalised |
| Per project | Variable (grows with the number of jobs) | OpEx (a company running cost, not related to an offering) | Startup Expense (one-time): written off, never capitalised |

#### Category: Human Resources

##### Infrastructure > Resources > Human Resources > Admin Team

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Monthly | Commission; Bonus | None |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Human Resources. Changing it moves the card | Places the card in its tile |
| 4 | Group | Admin Team | None | Subtitle (text) | Automatic | “Admin Team”, shown directly under the Category | A dropdown with one option is not used |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Needs Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Needs Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Qty<br>Price<br>Currency<br>Frequency | Qty<br>Price<br>(none)<br>Monthly | Type<br>Type<br>Select<br>None (shown) | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Read-only text | Optional / Required / Automatic / Automatic | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The gross salary of one person; employer on-costs are a calculated line<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Monthly. A list with one option is shown as text | One line. A card without a price is incomplete: red glow, left out of every total |
| 10 | Allowance<br>Frequency | Allowance<br>Monthly | Type<br>None (shown) | Number box<br>Read-only text | Optional / Automatic | **Allowance:** An allowance given to people who work from home<br>**Frequency:** Monthly | The allowance is a payment to the person, so it sits on the people cards |
| 11 | Extra: Commission | Commission | Tick, then type | Checkbox and number box | Optional | A share of sales paid to the person (frequency % of Rev) | It depends on this one card, so it sits here |
| 12 | Extra: Bonus | Bonus | Tick, then type | Checkbox and number box | Optional | A payment above pay (frequency Annually) | It depends on this one card, so it sits here |
| 13 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Monthly | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |

##### Infrastructure > Resources > Human Resources > Founders & Owners (the Founders tile)

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>None (shown)<br>Click | Read-only number<br>Read-only text<br>Button | Automatic / Automatic / Button | **Number:** The card number<br>**Name:** From the Legal Entity (Founders & Ownership)<br>**Remove ×:** Not offered | Founders are defined once, on the Legal Entity page |
| 2 | Start date | Start date | Pick a date | Calendar | Required | When the pay starts. A founder has no end date | Places the pay in time |
| 3 | Roles | None (as the app; 2026-11-19 reconciliation) | None (shown) | Read-only bullet list | Automatic | From the Founders Profile | Shows what each founder does |
| 4 | Salary<br>Frequency | Salary<br>Frequency | Type<br>Select | Number box<br>Dropdown | Required / Required | **Salary:** The label carries the organisation's currency<br>**Frequency:** Weekly, Monthly or Annually (default Monthly); it also sets the period of the hours | The pay is the cost; the tile keeps its own period list |
| 5 | Working Hrs<br>Delivery Hrs | Working Hrs<br>Delivery Hrs | Type<br>Type | Number box<br>Number box | Required / Required | **Working Hrs:** Hours in the chosen period<br>**Delivery Hrs:** Cannot exceed working hours; a muted line shows the percentage of working hours | Feed the capacity and the cost per offering |
| 6 | Allowance<br>Frequency | Allowance<br>Monthly | Type<br>None (shown) | Number box<br>Read-only text | Optional / Automatic | **Allowance:** An allowance given to people who work from home<br>**Frequency:** Monthly | The allowance is a payment to the person, so it sits on the people cards |
| 7 | Extra: Commission | Commission | Tick, then type | Checkbox and number box | Optional | A share of sales paid to the person (frequency % of Rev) | It depends on this one card, so it sits here |
| 8 | Extra: Bonus | Bonus | Tick, then type | Checkbox and number box | Optional | A payment above pay (frequency Annually) | It depends on this one card, so it sits here |
| 9 | Responsibilities | Responsibilities | None (shown) | Read-only list with a Completed fold | Automatic | The activities this founder works on (their Team) or is responsible for (the Links filter's "Responsible" shows the latter; no mark after the name since 2026-11-20); the suppliers and legal expenses they answer for (owner, 2026-11-19 00:04: "A: One list, Responsible marked"; the card has no Links section) | Shows the founder's load |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Weekly, Monthly or Annually | Fixed | OpEx; employer on-costs are a calculated OpEx line | Start-up expense (pre-launch fixed costs of the pre-operational period) |

#### Activities

##### Infrastructure > Activities > Pre-Operational

**What it holds:** Anything that runs before the opening: machinery and its installation by Technical Support, legal and accounting, a Testing & Training card, a launch event. It has a type (Capital Expenditure or Start-up Expenses), but the type is not shown as a category.

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Activity name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Between the Plan Start and the Opening Date. Inside the limits of its category<br>**End date:** Not before the start date, and inside the limits of its category. Left empty, the activity counts as one day | Placed after the name; set by the user |
| 3 | Group | Group | Select | Dropdown | Required | Pre-Operational (from the Plan Start to the Opening Date); Operational (from the Opening Date). Each category shows its period, taken from the Plan Start and the Opening Date | The group files the activity; it gives no cost nature to anything linked |
| 4 | Type | Type | Select | Dropdown | Required | Capital Expenditure; Start-up Expenses. It is not shown as a category or a tile | The type sets which pre-operational line the activity serves |
| 5 | Team<br>Link symbol<br>+ | Team<br>🔗<br>+ | Select<br>Click<br>Click | Dropdown<br>Link<br>Button | Required / Automatic / Button | **Team** (once Performer; owner, 2026-11-16 20:22; its "i": "Who does this work: founders, staff, partners or suppliers."): its choices headed Founders, Staff (the place's Human Resources cards), Partners and Suppliers of the same place, each of the last three ending in "+ New … card", which makes that card, puts it in the row and opens it beside the activity. When a card stands for several people (its Qty), a number box picks how many take part, never more than the card holds<br>**Link symbol:** Beside a founder, staff, partner or supplier; a click opens its card, which lists the activities it works on<br>**+:** Adds another to the Team ("Add to Team") | Someone must carry it out |
| 6 | Resources<br>Resource<br>Units<br>Link symbol<br>+ | Resources<br>Resource<br>Units<br>🔗<br>+ | Tick<br>Select<br>Type<br>Click<br>Click | Checkbox<br>Dropdown<br>Number box (whole numbers)<br>Link<br>Button | Optional / Required / Optional / Automatic / Button | **Resources:** Ticking it opens the resource list<br>**Resource:** Shown when ticked: the resources of the place. A linked card's start date cannot be after the activity's start date when the activity has no end date, or after its end date when it has one<br>**Units:** Shown beside a resource that has units, never more than the resource has<br>**Link symbol:** Beside the resource; a click opens its card<br>**+:** Adds another resource | An activity depends on the resources it uses |
| 7 | Cost | Cost | None (shown) | Read-only text | Automatic | Shown after the last linked resource, with the estimated cost of each. It is named Total when more than 2 linked cards carry values. The card holds no price and no quantity | It presents; it does not hold |
| 8 | Responsible | Responsible | Tick, then select | Checkbox, then a dropdown of founders | Required | Hidden when there is one founder | Someone must answer for it |
| 9 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 10 | Completed | Completed | Tick | Checkbox | Optional | Ticking it freezes the card and files it under the grey Completed tile; All Tiles hides it by default | Closes finished work |

###### Behind the scenes (not shown on the card)

The activity card carries no cost and no cost nature, and no card takes its cost nature from it. The group is only a filing and a date rule. For reference, the nature usually met in that group: Start-up expense (CapEx for an asset).

##### Infrastructure > Activities > Operational

**What it holds:** The daily running of the company: air conditioning service, administration, a team party, scheduled maintenance linked to Technical Support.

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Activity name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** The Opening Date or later. Inside the limits of its category<br>**End date:** Not before the start date, and inside the limits of its category. Left empty, the activity counts as one day | Placed after the name; set by the user |
| 3 | Group | Group | Select | Dropdown | Required | Pre-Operational (from the Plan Start to the Opening Date); Operational (from the Opening Date). Each category shows its period, taken from the Plan Start and the Opening Date | The group files the activity; it gives no cost nature to anything linked |
| 4 | Team<br>Link symbol<br>+ | Team<br>🔗<br>+ | Select<br>Click<br>Click | Dropdown<br>Link<br>Button | Required / Automatic / Button | **Team** (once Performer; owner, 2026-11-16 20:22; its "i": "Who does this work: founders, staff, partners or suppliers."): its choices headed Founders, Staff (the place's Human Resources cards), Partners and Suppliers of the same place, each of the last three ending in "+ New … card", which makes that card, puts it in the row and opens it beside the activity. When a card stands for several people (its Qty), a number box picks how many take part, never more than the card holds<br>**Link symbol:** Beside a founder, staff, partner or supplier; a click opens its card, which lists the activities it works on<br>**+:** Adds another to the Team ("Add to Team") | Someone must carry it out |
| 5 | Resources<br>Resource<br>Units<br>Link symbol<br>+ | Resources<br>Resource<br>Units<br>🔗<br>+ | Tick<br>Select<br>Type<br>Click<br>Click | Checkbox<br>Dropdown<br>Number box (whole numbers)<br>Link<br>Button | Optional / Required / Optional / Automatic / Button | **Resources:** Ticking it opens the resource list<br>**Resource:** Shown when ticked: the resources of the place. A linked card's start date cannot be after the activity's start date when the activity has no end date, or after its end date when it has one<br>**Units:** Shown beside a resource that has units, never more than the resource has<br>**Link symbol:** Beside the resource; a click opens its card<br>**+:** Adds another resource | An activity depends on the resources it uses |
| 6 | Cost | Cost | None (shown) | Read-only text | Automatic | Shown after the last linked resource, with the estimated cost of each. It is named Total when more than 2 linked cards carry values. The card holds no price and no quantity | It presents; it does not hold |
| 7 | Responsible | Responsible | Tick, then select | Checkbox, then a dropdown of founders | Required | Hidden when there is one founder | Someone must answer for it |
| 8 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 9 | Completed | Completed | Tick | Checkbox | Optional | Ticking it freezes the card and files it under the grey Completed tile; All Tiles hides it by default | Closes finished work |

###### Behind the scenes (not shown on the card)

The activity card carries no cost and no cost nature, and no card takes its cost nature from it. The group is only a filing and a date rule. For reference, the nature usually met in that group: OpEx.

#### Partners

##### Infrastructure > Partners > Alliances & Networks > Alliances & Networks

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Annually | None | None |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Partner name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Group | Alliances & Networks | None | Subtitle (text) | Automatic | “Alliances & Networks”, shown directly under the Category | A dropdown with one option is not used |
| 4 | Price<br>Currency<br>Frequency | Price<br>(none)<br>Annually | Type<br>Select<br>None (shown) | Number box (decimal)<br>Searchable dropdown, no label<br>Read-only text | Required / Automatic / Automatic | **Price:** The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Annually. A list with one option is shown as text | One line. A card without a price is incomplete: red glow, left out of every total |
| 5 | Responsible | Responsible | Tick, then select | Checkbox, then a dropdown of founders | Required | Hidden when there is one founder | Someone must coordinate the work |
| 6 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** The organisation, the contact and the terms of the agreement may be written here<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Annually | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |

#### Suppliers

##### Infrastructure > Suppliers > Goods & Equipment > Goods & Equipment

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Per unit | None | Furniture & Fittings, Devices & Tools, Business Consumables |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Supplier name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Group | Group | Select | Dropdown | Required | Goods & Equipment, Business Services, Creative & IT Services, Property, Vehicles & Facilities, Technical Support | The group sets the defaults of the card |
| 4 | Price<br>Currency<br>Frequency<br>Unit | Price<br>(none)<br>Per unit<br>(none) | Type<br>Select<br>None (shown)<br>Select | Number box (decimal)<br>Searchable dropdown, no label<br>Read-only text<br>Dropdown, no label | Required / Automatic / Automatic / Required | **Price:** The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Per unit. A list with one option is shown as text<br>**Unit:** Shown when Frequency is Per unit. order, bill, unit. The list follows the group and always includes “unit” | One line. A card without a price is incomplete: red glow, left out of every total |
| 5 | Responsible | Responsible | Tick, then select | Checkbox, then a dropdown of founders | Required | Hidden when there is one founder | Someone must coordinate the work |
| 6 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** The supplier, the contact, the terms and the lead time may be written here<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Per unit | Variable | OpEx (a company running cost, not related to an offering) | Startup Expense (one-time): written off, never capitalised |

##### Infrastructure > Suppliers > Business Services > Business Services

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Monthly, Annually, Per project | None | an insurance broker links to Insurances cards |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Supplier name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Group | Group | Select | Dropdown | Required | Goods & Equipment, Business Services, Creative & IT Services, Property, Vehicles & Facilities, Technical Support | The group sets the defaults of the card |
| 4 | Price<br>Currency<br>Frequency | Price<br>(none)<br>Frequency | Type<br>Select<br>Select | Number box (decimal)<br>Searchable dropdown, no label<br>Dropdown | Required / Automatic / Required | **Price:** The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Monthly, Annually, Per project | One line. A card without a price is incomplete: red glow, left out of every total |
| 5 | Payment Plan<br>Plan | Payment Plan<br>(none) | Tick<br>Select | Checkbox<br>Dropdown, no label | Optional / Required | **Payment Plan:** Shown when the Frequency is Per project. Unticked means paid in full. Ticking it opens the plan<br>**Plan:** Shown when ticked: Deposit & Balance; Instalments; Milestones | It decides when the cash leaves, not the cost |
| 6 | Deposit %<br>Balance date | Deposit %<br>Balance date | Type<br>Pick a date | Number box (%)<br>Calendar | Required / Required | **Deposit %:** Shown for Deposit & Balance. The share paid at the Start date; the rest is the balance<br>**Balance date:** Shown for Deposit & Balance. Defaults to the End date; it can be any date, for example a stage | Two dates: the first is the Start date |
| 7 | Instalments<br>Instalment lines | Instalments<br>Instalment lines | Type<br>Pick a date | Number box (whole numbers)<br>Calendars and number boxes | Required / Automatic | **Instalments:** Shown for Instalments. The number of fixed payments between the Start and End dates; both dates are needed<br>**Instalment lines:** The app sets equal dates and amounts; the user may move the dates and edit or round the amounts | Equal payments over the period, adjustable |
| 8 | Milestone<br>Milestone %<br>Milestone date<br>+ | Milestone<br>Milestone %<br>Milestone date<br>+ | Type<br>Type<br>Pick a date<br>Click | Text box<br>Number box (%)<br>Calendar<br>Button | Required / Required / Required / Button | **Milestone:** Shown for Milestones. The title of a stage; more detail goes in the Description<br>**Milestone %:** The share paid at this stage<br>**Milestone date:** Set by the user, beside the %<br>**+:** Adds another milestone, until the total is 100% | Payment tied to stages of the work |
| 9 | Responsible | Responsible | Tick, then select | Checkbox, then a dropdown of founders | Required | Hidden when there is one founder | Someone must coordinate the work |
| 10 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** The supplier, the contact, the terms and the lead time may be written here<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Monthly | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |
| Annually | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |
| Per project | Variable (grows with the number of jobs) | OpEx (a company running cost, not related to an offering) | Startup Expense (one-time): written off, never capitalised |

##### Infrastructure > Suppliers > Creative & IT Services > Creative & IT Services

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Per project, Monthly | None | Software & Web |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Supplier name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Group | Group | Select | Dropdown | Required | Goods & Equipment, Business Services, Creative & IT Services, Property, Vehicles & Facilities, Technical Support | The group sets the defaults of the card |
| 4 | Price<br>Currency<br>Frequency | Price<br>(none)<br>Frequency | Type<br>Select<br>Select | Number box (decimal)<br>Searchable dropdown, no label<br>Dropdown | Required / Automatic / Required | **Price:** The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Per project, Monthly | One line. A card without a price is incomplete: red glow, left out of every total |
| 5 | Payment Plan<br>Plan | Payment Plan<br>(none) | Tick<br>Select | Checkbox<br>Dropdown, no label | Optional / Required | **Payment Plan:** Shown when the Frequency is Per project. Unticked means paid in full. Ticking it opens the plan<br>**Plan:** Shown when ticked: Deposit & Balance; Instalments; Milestones | It decides when the cash leaves, not the cost |
| 6 | Deposit %<br>Balance date | Deposit %<br>Balance date | Type<br>Pick a date | Number box (%)<br>Calendar | Required / Required | **Deposit %:** Shown for Deposit & Balance. The share paid at the Start date; the rest is the balance<br>**Balance date:** Shown for Deposit & Balance. Defaults to the End date; it can be any date, for example a stage | Two dates: the first is the Start date |
| 7 | Instalments<br>Instalment lines | Instalments<br>Instalment lines | Type<br>Pick a date | Number box (whole numbers)<br>Calendars and number boxes | Required / Automatic | **Instalments:** Shown for Instalments. The number of fixed payments between the Start and End dates; both dates are needed<br>**Instalment lines:** The app sets equal dates and amounts; the user may move the dates and edit or round the amounts | Equal payments over the period, adjustable |
| 8 | Milestone<br>Milestone %<br>Milestone date<br>+ | Milestone<br>Milestone %<br>Milestone date<br>+ | Type<br>Type<br>Pick a date<br>Click | Text box<br>Number box (%)<br>Calendar<br>Button | Required / Required / Required / Button | **Milestone:** Shown for Milestones. The title of a stage; more detail goes in the Description<br>**Milestone %:** The share paid at this stage<br>**Milestone date:** Set by the user, beside the %<br>**+:** Adds another milestone, until the total is 100% | Payment tied to stages of the work |
| 9 | Responsible | Responsible | Tick, then select | Checkbox, then a dropdown of founders | Required | Hidden when there is one founder | Someone must coordinate the work |
| 10 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** The supplier, the contact, the terms and the lead time may be written here<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Per project | Variable (grows with the number of jobs) | OpEx (a company running cost, not related to an offering) | Startup Expense (one-time): written off, never capitalised |
| Monthly | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |

A build that results in an identifiable asset the company owns (a website, code), linked to that asset, is capitalised with it; design time, advice and research are expensed. Before the opening a service that is not capitalised is a Start-up expense.

##### Infrastructure > Suppliers > Property, Vehicles & Facilities > Property, Vehicles & Facilities

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Monthly | Cost option: Lease of a unit (Deposit; Service charge; the property tax), Vehicle lease (Road tax); with none chosen, by what is connected | holds the rent of a rented Premises card, or the lease of a Company Vehicles card, and shows the link to it |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Supplier name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Group | Group | Select | Dropdown | Required | Goods & Equipment, Business Services, Creative & IT Services, Property, Vehicles & Facilities, Technical Support | The group sets the defaults of the card |
| 4 | Cost option | Cost option | Select | Dropdown | Optional | Lease of a unit; Vehicle lease. It says what is rented, and so which extras the card asks (change 3, owner's go 2027-01-02 17:40 UTC+2). With none chosen, what is connected decides: a rented space a lease, a rented vehicle a vehicle lease | One choice says what is rented |
| 4a | Qty<br>Price<br>Currency<br>Frequency | Qty<br>Price<br>(none)<br>Monthly | Type<br>Type<br>Select<br>None (shown) | Number box (whole numbers)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Read-only text | Required / Required / Automatic / Automatic | **Qty:** Shown when a vehicle is connected. The number of vehicles leased; placed before the price<br>**Price:** The rent or lease of the connected space or vehicle<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Monthly. A list with one option is shown as text | One line. A card without a price is incomplete: red glow, left out of every total |
| 5 | Extra: Deposit | Deposit | Tick, then type | Checkbox and number box | Optional | A refundable sum held until the space is returned (frequency One-time). Asked for a Lease of a unit, or a connected Premises card with no option chosen | It depends on the connected workspace |
| 6 | Extra: Service charge | Service charge | Tick, then type | Checkbox and number box | Optional | Shared services beside the rent (frequency Monthly). Asked for a Lease of a unit, or a connected Premises card with no option chosen | It depends on the connected workspace |
| 7 | Extra: Commercial property tax | Business rates (GB), Commercial rates (IE), Property tax (US, CA), Council rates (AU, NZ) | Tick, then type | Checkbox and number box | Optional | The local tax on commercial premises (frequency Annually), named as the country names it (extraLabelOf). Asked for a Lease of a unit, or a connected Premises card with no option chosen | It depends on the connected workspace |
| 8 | Extra: Road tax | Road tax | Tick, then type | Checkbox and number box | Optional | The yearly tax for using a leased vehicle (frequency Annually). Asked for a Vehicle lease, or a connected Company Vehicles card with no option chosen | A leased vehicle has no utilities or property tax, so only the road tax shows |
| 9 | Responsible | Responsible | Tick, then select | Checkbox, then a dropdown of founders | Required | Hidden when there is one founder | Someone must coordinate the work |
| 10 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** The supplier, the contact, the terms and the lead time may be written here<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Monthly | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |

##### Infrastructure > Suppliers > Technical Support > Technical Support

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Per project, Per unit, Annually | None | a supplier card with a start date. It takes no cost nature from an activity card |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Supplier name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Group | Group | Select | Dropdown | Required | Goods & Equipment, Business Services, Creative & IT Services, Property, Vehicles & Facilities, Technical Support | The group sets the defaults of the card |
| 4 | Price<br>Currency<br>Frequency<br>Unit | Price<br>(none)<br>Frequency<br>(none) | Type<br>Select<br>Select<br>Select | Number box (decimal)<br>Searchable dropdown, no label<br>Dropdown<br>Dropdown, no label | Required / Automatic / Required / Required | **Price:** The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Per project, Per unit, Annually<br>**Unit:** Shown when Frequency is Per unit. hour, visit, unit. The list follows the group and always includes “unit” | One line. A card without a price is incomplete: red glow, left out of every total |
| 5 | Payment Plan<br>Plan | Payment Plan<br>(none) | Tick<br>Select | Checkbox<br>Dropdown, no label | Optional / Required | **Payment Plan:** Shown when the Frequency is Per project. Unticked means paid in full. Ticking it opens the plan<br>**Plan:** Shown when ticked: Deposit & Balance; Instalments; Milestones | It decides when the cash leaves, not the cost |
| 6 | Deposit %<br>Balance date | Deposit %<br>Balance date | Type<br>Pick a date | Number box (%)<br>Calendar | Required / Required | **Deposit %:** Shown for Deposit & Balance. The share paid at the Start date; the rest is the balance<br>**Balance date:** Shown for Deposit & Balance. Defaults to the End date; it can be any date, for example a stage | Two dates: the first is the Start date |
| 7 | Instalments<br>Instalment lines | Instalments<br>Instalment lines | Type<br>Pick a date | Number box (whole numbers)<br>Calendars and number boxes | Required / Automatic | **Instalments:** Shown for Instalments. The number of fixed payments between the Start and End dates; both dates are needed<br>**Instalment lines:** The app sets equal dates and amounts; the user may move the dates and edit or round the amounts | Equal payments over the period, adjustable |
| 8 | Milestone<br>Milestone %<br>Milestone date<br>+ | Milestone<br>Milestone %<br>Milestone date<br>+ | Type<br>Type<br>Pick a date<br>Click | Text box<br>Number box (%)<br>Calendar<br>Button | Required / Required / Required / Button | **Milestone:** Shown for Milestones. The title of a stage; more detail goes in the Description<br>**Milestone %:** The share paid at this stage<br>**Milestone date:** Set by the user, beside the %<br>**+:** Adds another milestone, until the total is 100% | Payment tied to stages of the work |
| 9 | Responsible | Responsible | Tick, then select | Checkbox, then a dropdown of founders | Required | Hidden when there is one founder | Someone must coordinate the work |
| 10 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** The supplier, the contact, the terms and the lead time may be written here<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Per project | Variable (grows with the number of jobs) | OpEx (a company running cost, not related to an offering) | Startup Expense (one-time): written off, never capitalised |
| Per unit | Variable | OpEx (a company running cost, not related to an offering) | Startup Expense (one-time): written off, never capitalised |
| Annually | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |

A service that builds or installs an asset (a machine and its installation) passes the three tests and, when its card is linked to that asset, is added to the asset's value whatever its own amount (Part D, section 4); a service that is not linked, and time, advice or research, is expensed: a Start-up expense before the opening, OpEx after it.

<a id="offering"></a>

### Offering

#### Resources

#### Category: Workspace

##### Offering > Resources > Workspace > Site Hire

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Per project | None | an Insurances card for the event is generated |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Workspace. Changing it moves the card | Places the card in its tile |
| 4 | Group | Group | Select | Dropdown | Required | Site Hire, Workshop & Storage | The group sets the defaults of the card |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Qty<br>Price<br>Currency<br>Frequency | Qty<br>Price<br>(none)<br>Per project | Type<br>Type<br>Select<br>None (shown) | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Read-only text | Optional / Required / Automatic / Automatic | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Per project. A list with one option is shown as text | One line. A card without a price is incomplete: red glow, left out of every total |
| 10 | Payment Plan<br>Plan | Payment Plan<br>(none) | Tick<br>Select | Checkbox<br>Dropdown, no label | Optional / Required | **Payment Plan:** Shown when the Frequency is Per project. Unticked means paid in full. Ticking it opens the plan<br>**Plan:** Shown when ticked: Deposit & Balance; Instalments; Milestones | It decides when the cash leaves, not the cost |
| 11 | Deposit %<br>Balance date | Deposit %<br>Balance date | Type<br>Pick a date | Number box (%)<br>Calendar | Required / Required | **Deposit %:** Shown for Deposit & Balance. The share paid at the Start date; the rest is the balance<br>**Balance date:** Shown for Deposit & Balance. Defaults to the End date; it can be any date, for example a stage | Two dates: the first is the Start date |
| 12 | Instalments<br>Instalment lines | Instalments<br>Instalment lines | Type<br>Pick a date | Number box (whole numbers)<br>Calendars and number boxes | Required / Automatic | **Instalments:** Shown for Instalments. The number of fixed payments between the Start and End dates; both dates are needed<br>**Instalment lines:** The app sets equal dates and amounts; the user may move the dates and edit or round the amounts | Equal payments over the period, adjustable |
| 13 | Milestone<br>Milestone %<br>Milestone date<br>+ | Milestone<br>Milestone %<br>Milestone date<br>+ | Type<br>Type<br>Pick a date<br>Click | Text box<br>Number box (%)<br>Calendar<br>Button | Required / Required / Required / Button | **Milestone:** Shown for Milestones. The title of a stage; more detail goes in the Description<br>**Milestone %:** The share paid at this stage<br>**Milestone date:** Set by the user, beside the %<br>**+:** Adds another milestone, until the total is 100% | Payment tied to stages of the work |
| 14 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 15 | Linked to | Linked to | Tick, then type | Checkboxes; with more than one ticked on a cost paid once or each period (a purchase priced per unit included), "How is it shared?" (dropdown: By the hours each one uses, By the revenue each one brings, In equal parts, My own split) and each Offering's percent beside it, a number box under My own split | Required | Default: by hours where the Offerings have Delivery cards, else by revenue. My own split totals 100%: a split short of it saves the card, leaves it out of the money figures and says so on the card (the Offerings field's red glow and the total line, "Total 80%: 20% left to share"). A cost paid per unit or as a share of revenue shows the ticks alone: each Offering pays it in full. Example: a monthly cost of 1,000 by the hours 70% and 30% sends 700 and 300 to the two offerings | The cost is attributed to each product, so the profitability of each is exact |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Per project | Step (a job-sized amount) | COGS | Startup Expense (one-time): written off, never capitalised |

##### Offering > Resources > Workspace > Workshop & Storage

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| One-time | Commercial property tax (when bought); Service charge (when bought) | a rented space uses the status Partners & Suppliers with a supplier in Landlords, Leasing & Warehouses, which holds the rent and its extras, including Handling per pallet; an Insurances card is generated |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Workspace. Changing it moves the card | Places the card in its tile |
| 4 | Group | Group | Select | Dropdown | Required | Site Hire, Workshop & Storage | The group sets the defaults of the card |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Rent; Activity; Buy. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Rent<br>Link symbol | Rent<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Rent:** Shown when the status is Rent. Opens or creates a card only in Landlords, Leasing & Warehouses; its card holds the rent and its extras<br>**Link symbol:** Beside the chosen name; a click opens the card | A rented space or vehicle is a supplier's service |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Price<br>Currency | Price<br>(none) | Type<br>Select | Number box (decimal)<br>Searchable dropdown, no label | Required / Automatic | **Price:** Shown when the status is Buy. A purchase, priced One-time. For Rent the price is on the supplier's card<br>**Currency:** The user may change it. The organisation's currency by default | One line. A card without a price is incomplete: red glow, left out of every total. The Frequency One-time is implied, so it is not shown |
| 10 | Extra: Commercial property tax (when bought) | Commercial property tax (when bought) | Tick, then type | Checkbox and number box | Optional | The local tax on commercial premises (frequency Annually) | It depends on this one card, so it sits here |
| 11 | Extra: Service charge (when bought) | Service charge (when bought) | Tick, then type | Checkbox and number box | Optional | Shared services of a shared building (frequency Monthly) | It depends on this one card, so it sits here |
| 12 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 13 | Linked to | Linked to | Tick, then type | Checkboxes; with more than one ticked on a cost paid once or each period (a purchase priced per unit included), "How is it shared?" (dropdown: By the hours each one uses, By the revenue each one brings, In equal parts, My own split) and each Offering's percent beside it, a number box under My own split | Required | Default: by hours where the Offerings have Delivery cards, else by revenue. My own split totals 100%: a split short of it saves the card, leaves it out of the money figures and says so on the card (the Offerings field's red glow and the total line, "Total 80%: 20% left to share"). A cost paid per unit or as a share of revenue shows the ticks alone: each Offering pays it in full. Example: a monthly cost of 1,000 by the hours 70% and 30% sends 700 and 300 to the two offerings | The cost is attributed to each product, so the profitability of each is exact |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| One-time | Step | CapEx at or above the capitalisation limit; OpEx below it | CapEx at or above the capitalisation limit; Start-up expense below it |

Rented (status Partners & Suppliers): the cost sits on the supplier's card. Bought (status Costs): a one-time purchase, CapEx.

#### Category: Utilities

##### Offering > Resources > Utilities > Process Utilities

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Per unit | None | Workshop & Storage |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Utilities. Changing it moves the card | Places the card in its tile |
| 4 | Group | Process Utilities | None | Subtitle (text) | Automatic | “Process Utilities”, shown directly under the Category | A dropdown with one option is not used |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Qty<br>Price<br>Currency<br>Frequency<br>Unit | Qty<br>Price<br>(none)<br>Per unit<br>(none) | Type<br>Type<br>Select<br>None (shown)<br>Select | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Read-only text<br>Dropdown, no label | Optional / Required / Automatic / Automatic / Required | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Per unit. A list with one option is shown as text<br>**Unit:** Shown when Frequency is Per unit. kWh, litre, m³, bill, unit. The list follows the group and always includes “unit” | One line. A card without a price is incomplete: red glow, left out of every total |
| 10 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 11 | Linked to | Linked to | Tick, then type | Checkboxes; with more than one ticked on a cost paid once or each period (a purchase priced per unit included), "How is it shared?" (dropdown: By the hours each one uses, By the revenue each one brings, In equal parts, My own split) and each Offering's percent beside it, a number box under My own split | Required | Default: by hours where the Offerings have Delivery cards, else by revenue. My own split totals 100%: a split short of it saves the card, leaves it out of the money figures and says so on the card (the Offerings field's red glow and the total line, "Total 80%: 20% left to share"). A cost paid per unit or as a share of revenue shows the ticks alone: each Offering pays it in full. Example: a monthly cost of 1,000 by the hours 70% and 30% sends 700 and 300 to the two offerings | The cost is attributed to each product, so the profitability of each is exact |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Per unit | Variable | COGS | Startup Expense (one-time): written off, never capitalised |

#### Category: Workstation

##### Offering > Resources > Workstation > Fixtures & Displays

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Per unit | None | Workshop & Storage |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Workstation. Changing it moves the card | Places the card in its tile |
| 4 | Group | Fixtures & Displays | None | Subtitle (text) | Automatic | “Fixtures & Displays”, shown directly under the Category | A dropdown with one option is not used |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Qty<br>Price<br>Currency<br>Frequency<br>Unit | Qty<br>Price<br>(none)<br>Per unit<br>(none) | Type<br>Type<br>Select<br>None (shown)<br>Select | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Read-only text<br>Dropdown, no label | Optional / Required / Automatic / Automatic / Required | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Per unit. A list with one option is shown as text<br>**Unit:** Shown when Frequency is Per unit. item, set, unit. The list follows the group and always includes “unit” | One line. A card without a price is incomplete: red glow, left out of every total |
| 10 | Useful life | Useful life | Type | Number box (years) | Optional | Shown when the status is Costs and the price of one unit, with its linked services, is at or above the capitalisation limit. It is how long the asset stays useful to the business, not how long it lasts. Prefilled with the default of the group from Settings; the user may change it. Depreciation starts when the asset is ready for use | Feeds the depreciation line |
| 11 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 12 | Linked to | Linked to | Tick, then type | Checkboxes; with more than one ticked on a cost paid once or each period (a purchase priced per unit included), "How is it shared?" (dropdown: By the hours each one uses, By the revenue each one brings, In equal parts, My own split) and each Offering's percent beside it, a number box under My own split | Required | Default: by hours where the Offerings have Delivery cards, else by revenue. My own split totals 100%: a split short of it saves the card, leaves it out of the money figures and says so on the card (the Offerings field's red glow and the total line, "Total 80%: 20% left to share"). A cost paid per unit or as a share of revenue shows the ticks alone: each Offering pays it in full. Example: a monthly cost of 1,000 by the hours 70% and 30% sends 700 and 300 to the two offerings | The cost is attributed to each product, so the profitability of each is exact |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Per unit | Step (a purchase: Qty × unit price) | CapEx when the price of one unit is at or above the capitalisation limit; OpEx below it | CapEx when the price of one unit is at or above the capitalisation limit; Start-up expense below it |

**Depreciation:** Starts at the Opening Date for an asset bought before it, and in the month the asset is installed and ready to run for an asset bought after it. It lands in COGS, because the asset helps to make or deliver the offering.

#### Category: Equipment

##### Offering > Resources > Equipment > Production Machinery

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Per unit | None | its installation is a Technical Support supplier card; an Insurances card is generated |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Equipment. Changing it moves the card | Places the card in its tile |
| 4 | Group | Group | Select | Dropdown | Required | Production Machinery, Devices & Tools | The group sets the defaults of the card |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Qty<br>Price<br>Currency<br>Frequency<br>Unit | Qty<br>Price<br>(none)<br>Per unit<br>(none) | Type<br>Type<br>Select<br>None (shown)<br>Select | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Read-only text<br>Dropdown, no label | Optional / Required / Automatic / Automatic / Required | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Per unit. A list with one option is shown as text<br>**Unit:** Shown when Frequency is Per unit. machine, item, unit. The list follows the group and always includes “unit” | One line. A card without a price is incomplete: red glow, left out of every total |
| 10 | Useful life | Useful life | Type | Number box (years) | Optional | Shown when the status is Costs and the price of one unit, with its linked services, is at or above the capitalisation limit. It is how long the asset stays useful to the business, not how long it lasts. Prefilled with the default of the group from Settings; the user may change it. Depreciation starts when the asset is ready for use | Feeds the depreciation line |
| 11 | Warranty<br>Warranty until | Warranty<br>(none) | Tick<br>Pick a date | Checkbox<br>Calendar, no label | Optional / Optional | **Warranty:** Information only: it locks nothing<br>**Warranty until:** Appears next to the checkbox when it is ticked | Shows how long the warranty lasts |
| 12 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 13 | Linked to | Linked to | Tick, then type | Checkboxes; with more than one ticked on a cost paid once or each period (a purchase priced per unit included), "How is it shared?" (dropdown: By the hours each one uses, By the revenue each one brings, In equal parts, My own split) and each Offering's percent beside it, a number box under My own split | Required | Default: by hours where the Offerings have Delivery cards, else by revenue. My own split totals 100%: a split short of it saves the card, leaves it out of the money figures and says so on the card (the Offerings field's red glow and the total line, "Total 80%: 20% left to share"). A cost paid per unit or as a share of revenue shows the ticks alone: each Offering pays it in full. Example: a monthly cost of 1,000 by the hours 70% and 30% sends 700 and 300 to the two offerings | The cost is attributed to each product, so the profitability of each is exact |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Per unit | Step (a purchase: Qty × unit price) | CapEx when the price of one unit is at or above the capitalisation limit; OpEx below it | CapEx when the price of one unit is at or above the capitalisation limit; Start-up expense below it |

**Depreciation:** Starts at the Opening Date for an asset bought before it, and in the month the asset is installed and ready to run for an asset bought after it. It lands in COGS, because the asset helps to make or deliver the offering.

##### Offering > Resources > Equipment > Devices & Tools

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Per unit, Annually | None | channel template T6 creates this card for display kit or hardware |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Equipment. Changing it moves the card | Places the card in its tile |
| 4 | Group | Group | Select | Dropdown | Required | Production Machinery, Devices & Tools | The group sets the defaults of the card |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Qty<br>Price<br>Currency<br>Frequency<br>Unit | Qty<br>Price<br>(none)<br>Frequency<br>(none) | Type<br>Type<br>Select<br>Select<br>Select | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Dropdown<br>Dropdown, no label | Optional / Required / Automatic / Required / Required | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Shown when the status is Costs. Per unit (purchase), Annually<br>**Unit:** Shown when Frequency is Per unit. item, set, unit. The list follows the group and always includes “unit” | One line. A card without a price is incomplete: red glow, left out of every total |
| 10 | Useful life | Useful life | Type | Number box (years) | Optional | Shown when the status is Costs and the price of one unit, with its linked services, is at or above the capitalisation limit. It is how long the asset stays useful to the business, not how long it lasts. Prefilled with the default of the group from Settings; the user may change it. Depreciation starts when the asset is ready for use | Feeds the depreciation line |
| 11 | Warranty<br>Warranty until | Warranty<br>(none) | Tick<br>Pick a date | Checkbox<br>Calendar, no label | Optional / Optional | **Warranty:** Information only: it locks nothing<br>**Warranty until:** Appears next to the checkbox when it is ticked | Shows how long the warranty lasts |
| 12 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 13 | Linked to | Linked to | Tick, then type | Checkboxes; with more than one ticked on a cost paid once or each period (a purchase priced per unit included), "How is it shared?" (dropdown: By the hours each one uses, By the revenue each one brings, In equal parts, My own split) and each Offering's percent beside it, a number box under My own split | Required | Default: by hours where the Offerings have Delivery cards, else by revenue. My own split totals 100%: a split short of it saves the card, leaves it out of the money figures and says so on the card (the Offerings field's red glow and the total line, "Total 80%: 20% left to share"). A cost paid per unit or as a share of revenue shows the ticks alone: each Offering pays it in full. Example: a monthly cost of 1,000 by the hours 70% and 30% sends 700 and 300 to the two offerings | The cost is attributed to each product, so the profitability of each is exact |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Per unit | Step (a purchase: Qty × unit price) | CapEx when the price of one unit is at or above the capitalisation limit; OpEx below it | CapEx when the price of one unit is at or above the capitalisation limit; Start-up expense below it |
| Annually | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |

**Depreciation:** Starts at the Opening Date for an asset bought before it, and in the month the asset is installed and ready to run for an asset bought after it. It lands in COGS, because the asset helps to make or deliver the offering.

#### Category: Vehicles

##### Offering > Resources > Vehicles > Delivery Vehicles

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Per unit | Road tax (when bought) | a leased vehicle uses the status Partners & Suppliers with a supplier in Landlords, Leasing & Warehouses, which holds the lease; an Insurances card is generated |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Vehicles. Changing it moves the card | Places the card in its tile |
| 4 | Group | Group | Select | Dropdown | Required | Delivery Vehicles, Delivery Running Costs | The group sets the defaults of the card |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Rent; Activity; Buy. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Rent<br>Link symbol | Rent<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Rent:** Shown when the status is Rent. Opens or creates a card only in Landlords, Leasing & Warehouses; its card holds the rent and its extras<br>**Link symbol:** Beside the chosen name; a click opens the card | A rented space or vehicle is a supplier's service |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Qty<br>Price<br>Currency<br>Frequency<br>Unit | Qty<br>Price<br>(none)<br>Per unit<br>vehicle | Type<br>Type<br>Select<br>None (shown)<br>None (shown) | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Read-only text<br>Read-only text | Optional / Required / Automatic / Automatic / Automatic | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Buy. A purchase, priced Per unit. For Rent the price is on the supplier's card<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Per unit. A list with one option is shown as text<br>**Unit:** vehicle. Shown when Frequency is Per unit; one option besides “unit”, so it is text | One line. A card without a price is incomplete: red glow, left out of every total |
| 10 | Useful life | Useful life | Type | Number box (years) | Optional | Shown when the status is Costs and the price of one unit, with its linked services, is at or above the capitalisation limit. It is how long the asset stays useful to the business, not how long it lasts. Prefilled with the default of the group from Settings; the user may change it. Depreciation starts when the asset is ready for use | Feeds the depreciation line |
| 11 | Extra: Road tax (when bought) | Road tax (when bought) | Tick, then type | Checkbox and number box | Optional | The yearly tax for using the vehicle; when leased it is on the supplier's card (frequency Annually) | It depends on this one card, so it sits here |
| 12 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 13 | Linked to | Linked to | Tick, then type | Checkboxes; with more than one ticked on a cost paid once or each period (a purchase priced per unit included), "How is it shared?" (dropdown: By the hours each one uses, By the revenue each one brings, In equal parts, My own split) and each Offering's percent beside it, a number box under My own split | Required | Default: by hours where the Offerings have Delivery cards, else by revenue. My own split totals 100%: a split short of it saves the card, leaves it out of the money figures and says so on the card (the Offerings field's red glow and the total line, "Total 80%: 20% left to share"). A cost paid per unit or as a share of revenue shows the ticks alone: each Offering pays it in full. Example: a monthly cost of 1,000 by the hours 70% and 30% sends 700 and 300 to the two offerings | The cost is attributed to each product, so the profitability of each is exact |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Per unit | Step (a purchase: Qty × unit price) | CapEx when the price of one unit is at or above the capitalisation limit; OpEx below it | CapEx when the price of one unit is at or above the capitalisation limit; Start-up expense below it |

**Depreciation:** Starts at the Opening Date for an asset bought before it, and in the month the asset is installed and ready to run for an asset bought after it. It lands in COGS, because the asset helps to make or deliver the offering.

Leased (status Partners & Suppliers): the cost sits on the supplier's card. Bought (status Costs): a purchase priced per unit.

##### Offering > Resources > Vehicles > Delivery Running Costs

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Per unit | None | Delivery Vehicles |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Vehicles. Changing it moves the card | Places the card in its tile |
| 4 | Group | Group | Select | Dropdown | Required | Delivery Vehicles, Delivery Running Costs | The group sets the defaults of the card |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Qty<br>Price<br>Currency<br>Frequency<br>Unit | Qty<br>Price<br>(none)<br>Per unit<br>(none) | Type<br>Type<br>Select<br>None (shown)<br>Select | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Read-only text<br>Dropdown, no label | Optional / Required / Automatic / Automatic / Required | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Per unit. A list with one option is shown as text<br>**Unit:** Shown when Frequency is Per unit. km, litre, delivery, bill, unit. The list follows the group and always includes “unit” | One line. A card without a price is incomplete: red glow, left out of every total |
| 10 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 11 | Linked to | Linked to | Tick, then type | Checkboxes; with more than one ticked on a cost paid once or each period (a purchase priced per unit included), "How is it shared?" (dropdown: By the hours each one uses, By the revenue each one brings, In equal parts, My own split) and each Offering's percent beside it, a number box under My own split | Required | Default: by hours where the Offerings have Delivery cards, else by revenue. My own split totals 100%: a split short of it saves the card, leaves it out of the money figures and says so on the card (the Offerings field's red glow and the total line, "Total 80%: 20% left to share"). A cost paid per unit or as a share of revenue shows the ticks alone: each Offering pays it in full. Example: a monthly cost of 1,000 by the hours 70% and 30% sends 700 and 300 to the two offerings | The cost is attributed to each product, so the profitability of each is exact |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Per unit | Variable | COGS | Startup Expense (one-time): written off, never capitalised |

#### Category: Digital Infrastructure

##### Offering > Resources > Digital Infrastructure > Sales & Delivery Tools

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Monthly, Annually | None | channel template T1 creates this card |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Digital Infrastructure. Changing it moves the card | Places the card in its tile |
| 4 | Group | Group | Select | Dropdown | Required | Sales & Delivery Tools, Platforms & APIs | The group sets the defaults of the card |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Qty<br>Price<br>Currency<br>Frequency | Qty<br>Price<br>(none)<br>Frequency | Type<br>Type<br>Select<br>Select | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Dropdown | Optional / Required / Automatic / Required | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Shown when the status is Costs. Monthly, Annually | One line. A card without a price is incomplete: red glow, left out of every total |
| 10 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 11 | Linked to | Linked to | Tick, then type | Checkboxes; with more than one ticked on a cost paid once or each period (a purchase priced per unit included), "How is it shared?" (dropdown: By the hours each one uses, By the revenue each one brings, In equal parts, My own split) and each Offering's percent beside it, a number box under My own split | Required | Default: by hours where the Offerings have Delivery cards, else by revenue. My own split totals 100%: a split short of it saves the card, leaves it out of the money figures and says so on the card (the Offerings field's red glow and the total line, "Total 80%: 20% left to share"). A cost paid per unit or as a share of revenue shows the ticks alone: each Offering pays it in full. Example: a monthly cost of 1,000 by the hours 70% and 30% sends 700 and 300 to the two offerings | The cost is attributed to each product, so the profitability of each is exact |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Monthly | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |
| Annually | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |

##### Offering > Resources > Digital Infrastructure > Platforms & APIs

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Per unit | None | None |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Digital Infrastructure. Changing it moves the card | Places the card in its tile |
| 4 | Group | Group | Select | Dropdown | Required | Sales & Delivery Tools, Platforms & APIs | The group sets the defaults of the card |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Qty<br>Price<br>Currency<br>Frequency<br>Unit | Qty<br>Price<br>(none)<br>Per unit<br>(none) | Type<br>Type<br>Select<br>None (shown)<br>Select | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Read-only text<br>Dropdown, no label | Optional / Required / Automatic / Automatic / Required | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Per unit. A list with one option is shown as text<br>**Unit:** Shown when Frequency is Per unit. call, token, request, unit. The list follows the group and always includes “unit” | One line. A card without a price is incomplete: red glow, left out of every total |
| 10 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 11 | Linked to | Linked to | Tick, then type | Checkboxes; with more than one ticked on a cost paid once or each period (a purchase priced per unit included), "How is it shared?" (dropdown: By the hours each one uses, By the revenue each one brings, In equal parts, My own split) and each Offering's percent beside it, a number box under My own split | Required | Default: by hours where the Offerings have Delivery cards, else by revenue. My own split totals 100%: a split short of it saves the card, leaves it out of the money figures and says so on the card (the Offerings field's red glow and the total line, "Total 80%: 20% left to share"). A cost paid per unit or as a share of revenue shows the ticks alone: each Offering pays it in full. Example: a monthly cost of 1,000 by the hours 70% and 30% sends 700 and 300 to the two offerings | The cost is attributed to each product, so the profitability of each is exact |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Per unit | Variable | COGS | Startup Expense (one-time): written off, never capitalised |

#### Category: Materials & Inventory

##### Offering > Resources > Materials & Inventory > Materials & Stock

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Per unit | None | channel template T8 creates this card for packaging and samples |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Materials & Inventory. Changing it moves the card | Places the card in its tile |
| 4 | Group | Materials & Stock | None | Subtitle (text) | Automatic | “Materials & Stock”, shown directly under the Category | A dropdown with one option is not used |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Qty<br>Price<br>Currency<br>Frequency<br>Unit | Qty<br>Price<br>(none)<br>Per unit<br>(none) | Type<br>Type<br>Select<br>None (shown)<br>Select | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Read-only text<br>Dropdown, no label | Optional / Required / Automatic / Automatic / Required | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Per unit. A list with one option is shown as text<br>**Unit:** Shown when Frequency is Per unit. kg, metre, litre, piece, box, unit. The list follows the group and always includes “unit” | One line. A card without a price is incomplete: red glow, left out of every total |
| 10 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 11 | Linked to | Linked to | Tick, then type | Checkboxes; with more than one ticked on a cost paid once or each period (a purchase priced per unit included), "How is it shared?" (dropdown: By the hours each one uses, By the revenue each one brings, In equal parts, My own split) and each Offering's percent beside it, a number box under My own split | Required | Default: by hours where the Offerings have Delivery cards, else by revenue. My own split totals 100%: a split short of it saves the card, leaves it out of the money figures and says so on the card (the Offerings field's red glow and the total line, "Total 80%: 20% left to share"). A cost paid per unit or as a share of revenue shows the ticks alone: each Offering pays it in full. Example: a monthly cost of 1,000 by the hours 70% and 30% sends 700 and 300 to the two offerings | The cost is attributed to each product, so the profitability of each is exact |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Per unit | Variable | COGS as units are sold: the stock is held as Inventory and drains month by month | A separate cash line (opening inventory, working capital), outside the contingency base. Not a Start-up expense: on the first day it becomes Inventory, a current asset, reaching COGS as units are sold |

#### Category: Documents & Rights

##### Offering > Resources > Documents & Rights > Insurances

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Annually, Per project | Cost option and billing type | Generated by a vehicle, workshop, event or channel (T12) |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** The renewal date of the policy | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Documents & Rights. Changing it moves the card | Places the card in its tile |
| 4 | Group | Group | Select | Dropdown | Required | Insurances, Licences, Royalties, Certificates, Tickets & Trip Costs | The group sets the defaults of the card |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Cost option | Cost option | Select | Dropdown | Required | **Cost option:** Commercial property & liability; Key-person or employee health The option locks the Frequency, which says how it is charged (change 8) | One choice routes the cost |
| 10 | Qty<br>Price<br>Currency<br>Frequency | Qty<br>Price<br>(none)<br>Frequency | Type<br>Type<br>Select<br>Select | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Dropdown | Optional / Required / Automatic / Required | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Shown when the status is Costs. Annually, Per project | One line. A card without a price is incomplete: red glow, left out of every total |
| 11 | Payment Plan<br>Plan | Payment Plan<br>(none) | Tick<br>Select | Checkbox<br>Dropdown, no label | Optional / Required | **Payment Plan:** Shown when the Frequency is Per project. Unticked means paid in full. Ticking it opens the plan<br>**Plan:** Shown when ticked: Deposit & Balance; Instalments; Milestones | It decides when the cash leaves, not the cost |
| 12 | Deposit %<br>Balance date | Deposit %<br>Balance date | Type<br>Pick a date | Number box (%)<br>Calendar | Required / Required | **Deposit %:** Shown for Deposit & Balance. The share paid at the Start date; the rest is the balance<br>**Balance date:** Shown for Deposit & Balance. Defaults to the End date; it can be any date, for example a stage | Two dates: the first is the Start date |
| 13 | Instalments<br>Instalment lines | Instalments<br>Instalment lines | Type<br>Pick a date | Number box (whole numbers)<br>Calendars and number boxes | Required / Automatic | **Instalments:** Shown for Instalments. The number of fixed payments between the Start and End dates; both dates are needed<br>**Instalment lines:** The app sets equal dates and amounts; the user may move the dates and edit or round the amounts | Equal payments over the period, adjustable |
| 14 | Milestone<br>Milestone %<br>Milestone date<br>+ | Milestone<br>Milestone %<br>Milestone date<br>+ | Type<br>Type<br>Pick a date<br>Click | Text box<br>Number box (%)<br>Calendar<br>Button | Required / Required / Required / Button | **Milestone:** Shown for Milestones. The title of a stage; more detail goes in the Description<br>**Milestone %:** The share paid at this stage<br>**Milestone date:** Set by the user, beside the %<br>**+:** Adds another milestone, until the total is 100% | Payment tied to stages of the work |
| 15 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** The cover limit, the grade (mandatory, recommended, optional) and any other detail may be written here. The insurer is added with +, as a Business Services supplier<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 16 | Linked to | Linked to | Tick, then type | Checkboxes; with more than one ticked on a cost paid once or each period (a purchase priced per unit included), "How is it shared?" (dropdown: By the hours each one uses, By the revenue each one brings, In equal parts, My own split) and each Offering's percent beside it, a number box under My own split | Required | Default: by hours where the Offerings have Delivery cards, else by revenue. My own split totals 100%: a split short of it saves the card, leaves it out of the money figures and says so on the card (the Offerings field's red glow and the total line, "Total 80%: 20% left to share"). A cost paid per unit or as a share of revenue shows the ticks alone: each Offering pays it in full. Example: a monthly cost of 1,000 by the hours 70% and 30% sends 700 and 300 to the two offerings | The cost is attributed to each product, so the profitability of each is exact |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Annually | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |
| Per project | Variable (grows with the number of jobs) | COGS | Startup Expense (one-time): written off, never capitalised |

##### Offering > Resources > Documents & Rights > Licences

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| One-time, Annually, Per unit | Cost option and billing type | None |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Documents & Rights. Changing it moves the card | Places the card in its tile |
| 4 | Group | Group | Select | Dropdown | Required | Insurances, Licences, Royalties, Certificates, Tickets & Trip Costs | The group sets the defaults of the card |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Cost option | Cost option | Select | Dropdown | Required | **Cost option:** Initial operating licence (Lump sum); Annual renewal (Fixed amount) The option locks the Frequency, which says how it is charged (change 8) | One choice routes the cost |
| 10 | Qty<br>Price<br>Currency<br>Frequency<br>Unit | Qty<br>Price<br>(none)<br>Frequency<br>(none) | Type<br>Type<br>Select<br>Select<br>Select | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Dropdown<br>Dropdown, no label | Optional / Required / Automatic / Required / Required | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Shown when the status is Costs. One-time, Annually, Per unit<br>**Unit:** Shown when Frequency is Per unit. seat, licence, user, unit. The list follows the group and always includes “unit” | One line. A card without a price is incomplete: red glow, left out of every total |
| 11 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 12 | Linked to | Linked to | Tick, then type | Checkboxes; with more than one ticked on a cost paid once or each period (a purchase priced per unit included), "How is it shared?" (dropdown: By the hours each one uses, By the revenue each one brings, In equal parts, My own split) and each Offering's percent beside it, a number box under My own split | Required | Default: by hours where the Offerings have Delivery cards, else by revenue. My own split totals 100%: a split short of it saves the card, leaves it out of the money figures and says so on the card (the Offerings field's red glow and the total line, "Total 80%: 20% left to share"). A cost paid per unit or as a share of revenue shows the ticks alone: each Offering pays it in full. Example: a monthly cost of 1,000 by the hours 70% and 30% sends 700 and 300 to the two offerings | The cost is attributed to each product, so the profitability of each is exact |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| One-time | Step | One-time OpEx (an initial permit) | Startup Expense (one-time): written off, never capitalised |
| Annually | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |
| Per unit | Variable | COGS | Startup Expense (one-time): written off, never capitalised |

##### Offering > Resources > Documents & Rights > Royalties

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| % of Rev, Monthly, Annually, One-time | Cost option and billing type | None |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Documents & Rights. Changing it moves the card | Places the card in its tile |
| 4 | Group | Group | Select | Dropdown | Required | Insurances, Licences, Royalties, Certificates, Tickets & Trip Costs | The group sets the defaults of the card |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Cost option | Cost option | Select | Dropdown | Required | **Cost option:** Royalty on sales (Percentage); Fixed royalty (Fixed amount); Upfront franchise or master licence fee (Lump sum) The option locks the Frequency, which says how it is charged (change 8) | One choice routes the cost |
| 10 | Qty<br>Price<br>Currency<br>Frequency | Qty<br>Price<br>(none)<br>Frequency | Type<br>Type<br>Select<br>Select | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Dropdown | Optional / Required / Automatic / Required | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Shown when the status is Costs. % of Rev, Monthly, Annually, One-time | One line. A card without a price is incomplete: red glow, left out of every total |
| 11 | Rate override | Rate override | Type | Number box (%) | Optional | Shown when the billing type is Percentage; the default comes from Settings | A special contract may differ |
| 12 | Amortisation period | Amortisation period | Type | Number box (years) | Required | Usually 5 to 10 | It spreads the cost of an intangible asset |
| 13 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 14 | Linked to | Linked to | Tick, then type | Checkboxes; with more than one ticked on a cost paid once or each period (a purchase priced per unit included), "How is it shared?" (dropdown: By the hours each one uses, By the revenue each one brings, In equal parts, My own split) and each Offering's percent beside it, a number box under My own split | Required | Default: by hours where the Offerings have Delivery cards, else by revenue. My own split totals 100%: a split short of it saves the card, leaves it out of the money figures and says so on the card (the Offerings field's red glow and the total line, "Total 80%: 20% left to share"). A cost paid per unit or as a share of revenue shows the ticks alone: each Offering pays it in full. Example: a monthly cost of 1,000 by the hours 70% and 30% sends 700 and 300 to the two offerings | The cost is attributed to each product, so the profitability of each is exact |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| % of Rev | Variable | COGS: a calculated line linked to the revenue | COGS: a calculated line (a fee on pre-sales is never charged to the startup fund) |
| Monthly | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |
| Annually | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |
| One-time | Step | An intangible asset amortised from the purchase date (an upfront franchise or master licence fee); a set-up fee is a one-time OpEx | An intangible asset amortised from the Opening Date, or a Start-up expense by its cost option |

##### Offering > Resources > Documents & Rights > Certificates

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Per project, Annually | None | Accreditation Bodies. Inputs: issued by, valid until, outcome (certificate, test report, permit) |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** The date the document expires | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Documents & Rights. Changing it moves the card | Places the card in its tile |
| 4 | Group | Group | Select | Dropdown | Required | Insurances, Licences, Royalties, Certificates, Tickets & Trip Costs | The group sets the defaults of the card |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Qty<br>Price<br>Currency<br>Frequency | Qty<br>Price<br>(none)<br>Frequency | Type<br>Type<br>Select<br>Select | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Dropdown | Optional / Required / Automatic / Required | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Shown when the status is Costs. Per project, Annually | One line. A card without a price is incomplete: red glow, left out of every total |
| 10 | Payment Plan<br>Plan | Payment Plan<br>(none) | Tick<br>Select | Checkbox<br>Dropdown, no label | Optional / Required | **Payment Plan:** Shown when the Frequency is Per project. Unticked means paid in full. Ticking it opens the plan<br>**Plan:** Shown when ticked: Deposit & Balance; Instalments; Milestones | It decides when the cash leaves, not the cost |
| 11 | Deposit %<br>Balance date | Deposit %<br>Balance date | Type<br>Pick a date | Number box (%)<br>Calendar | Required / Required | **Deposit %:** Shown for Deposit & Balance. The share paid at the Start date; the rest is the balance<br>**Balance date:** Shown for Deposit & Balance. Defaults to the End date; it can be any date, for example a stage | Two dates: the first is the Start date |
| 12 | Instalments<br>Instalment lines | Instalments<br>Instalment lines | Type<br>Pick a date | Number box (whole numbers)<br>Calendars and number boxes | Required / Automatic | **Instalments:** Shown for Instalments. The number of fixed payments between the Start and End dates; both dates are needed<br>**Instalment lines:** The app sets equal dates and amounts; the user may move the dates and edit or round the amounts | Equal payments over the period, adjustable |
| 13 | Milestone<br>Milestone %<br>Milestone date<br>+ | Milestone<br>Milestone %<br>Milestone date<br>+ | Type<br>Type<br>Pick a date<br>Click | Text box<br>Number box (%)<br>Calendar<br>Button | Required / Required / Required / Button | **Milestone:** Shown for Milestones. The title of a stage; more detail goes in the Description<br>**Milestone %:** The share paid at this stage<br>**Milestone date:** Set by the user, beside the %<br>**+:** Adds another milestone, until the total is 100% | Payment tied to stages of the work |
| 14 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** The outcome (certificate, test report, permit) and any other detail may be written here. The issuing body or inspector is added with +, as a supplier<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 15 | Linked to | Linked to | Tick, then type | Checkboxes; with more than one ticked on a cost paid once or each period (a purchase priced per unit included), "How is it shared?" (dropdown: By the hours each one uses, By the revenue each one brings, In equal parts, My own split) and each Offering's percent beside it, a number box under My own split | Required | Default: by hours where the Offerings have Delivery cards, else by revenue. My own split totals 100%: a split short of it saves the card, leaves it out of the money figures and says so on the card (the Offerings field's red glow and the total line, "Total 80%: 20% left to share"). A cost paid per unit or as a share of revenue shows the ticks alone: each Offering pays it in full. Example: a monthly cost of 1,000 by the hours 70% and 30% sends 700 and 300 to the two offerings | The cost is attributed to each product, so the profitability of each is exact |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Per project | Step (a job-sized amount) | COGS | Startup Expense (one-time): written off, never capitalised |
| Annually | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |

##### Offering > Resources > Documents & Rights > Tickets & Trip Costs

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Per unit, Per project | None | channel template T7 creates this card for travel |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Documents & Rights. Changing it moves the card | Places the card in its tile |
| 4 | Group | Group | Select | Dropdown | Required | Insurances, Licences, Royalties, Certificates, Tickets & Trip Costs | The group sets the defaults of the card |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Qty<br>Price<br>Currency<br>Frequency<br>Unit | Qty<br>Price<br>(none)<br>Frequency<br>(none) | Type<br>Type<br>Select<br>Select<br>Select | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Dropdown<br>Dropdown, no label | Optional / Required / Automatic / Required / Required | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Shown when the status is Costs. Per unit, Per project<br>**Unit:** Shown when Frequency is Per unit. trip, ticket, night, person, unit. The list follows the group and always includes “unit” | One line. A card without a price is incomplete: red glow, left out of every total |
| 10 | Payment Plan<br>Plan | Payment Plan<br>(none) | Tick<br>Select | Checkbox<br>Dropdown, no label | Optional / Required | **Payment Plan:** Shown when the Frequency is Per project. Unticked means paid in full. Ticking it opens the plan<br>**Plan:** Shown when ticked: Deposit & Balance; Instalments; Milestones | It decides when the cash leaves, not the cost |
| 11 | Deposit %<br>Balance date | Deposit %<br>Balance date | Type<br>Pick a date | Number box (%)<br>Calendar | Required / Required | **Deposit %:** Shown for Deposit & Balance. The share paid at the Start date; the rest is the balance<br>**Balance date:** Shown for Deposit & Balance. Defaults to the End date; it can be any date, for example a stage | Two dates: the first is the Start date |
| 12 | Instalments<br>Instalment lines | Instalments<br>Instalment lines | Type<br>Pick a date | Number box (whole numbers)<br>Calendars and number boxes | Required / Automatic | **Instalments:** Shown for Instalments. The number of fixed payments between the Start and End dates; both dates are needed<br>**Instalment lines:** The app sets equal dates and amounts; the user may move the dates and edit or round the amounts | Equal payments over the period, adjustable |
| 13 | Milestone<br>Milestone %<br>Milestone date<br>+ | Milestone<br>Milestone %<br>Milestone date<br>+ | Type<br>Type<br>Pick a date<br>Click | Text box<br>Number box (%)<br>Calendar<br>Button | Required / Required / Required / Button | **Milestone:** Shown for Milestones. The title of a stage; more detail goes in the Description<br>**Milestone %:** The share paid at this stage<br>**Milestone date:** Set by the user, beside the %<br>**+:** Adds another milestone, until the total is 100% | Payment tied to stages of the work |
| 14 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 15 | Linked to | Linked to | Tick, then type | Checkboxes; with more than one ticked on a cost paid once or each period (a purchase priced per unit included), "How is it shared?" (dropdown: By the hours each one uses, By the revenue each one brings, In equal parts, My own split) and each Offering's percent beside it, a number box under My own split | Required | Default: by hours where the Offerings have Delivery cards, else by revenue. My own split totals 100%: a split short of it saves the card, leaves it out of the money figures and says so on the card (the Offerings field's red glow and the total line, "Total 80%: 20% left to share"). A cost paid per unit or as a share of revenue shows the ticks alone: each Offering pays it in full. Example: a monthly cost of 1,000 by the hours 70% and 30% sends 700 and 300 to the two offerings | The cost is attributed to each product, so the profitability of each is exact |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Per unit | Variable | COGS | Startup Expense (one-time): written off, never capitalised |
| Per project | Variable (grows with the number of jobs) | COGS | Startup Expense (one-time): written off, never capitalised |

#### Category: Human Resources

**Every Staff card, the Delivery Team's and the Admin Team's, also has** (owner, 2026-11-17; Questions 19, 14; since 2026-12-16 Questions 19 s4.13, D2 and D3): **Working Hours** (the hours a month the person is paid to work; it replaced "Hours a month they can give", stored the same; its "i" names the country's paid leave for information only, Questions 19 s4.21) -- a side number box, optional, in its Team section before the Notes (2026-11-19, 3.5); no Weeks Off since 2026-12-16 (s4.21). Where its Working Hours pass the law's week, a line under them gives the overtime's cost (s4.20). A person's **Leave** (was Dates Away, Questions 19 s4.17) is kept in the Workbook's Taskbook since 2026-12-17, not on the Staff or Founder card (Questions 19 s4.22); their tasks are One-off Activity cards since 2026-12-19 (Questions 19 s4.23), and the Taskbook's Weekly grid says "39.00 of 37.50 Hrs this week" against these Working Hours. Read by Capacity & Delivery: the card's own row and bar there, and by the hourly pay check. **A paid Staff card** (its Status Costs, a price above 0; Infrastructure's Admin Team or the Offering's Delivery Team) **of a business that is not a company also asks** "Is this person part of your family?" (Yes / No; Questions 10, LF3; HSE40), in its Team section; never a Partner's or Supplier's card.

##### Offering > Resources > Human Resources > Delivery Team

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Monthly, Per unit | Commission; Bonus | None |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Resource name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Category | Category | Select | Dropdown | Required | The categories of this place; this card is in Human Resources. Changing it moves the card | Places the card in its tile |
| 4 | Group | Delivery Team | None | Subtitle (text) | Automatic | “Delivery Team”, shown directly under the Category | A dropdown with one option is not used |
| 5 | Status<br>+ | Status<br>+ | Select<br>Click | Dropdown<br>Button | Required / Button | **Status:** Exists / Free; Partners & Suppliers; Needs Activity; Costs. The first status shows the options of this card; Buy or Costs shows the price<br>**+:** Adds another status row below | The price matters only when the card is a cost; a card can depend on several things |
| 6 | Category<br>Group<br>Name<br>Link symbol | Category<br>Group<br>Name<br>🔗 | Select<br>Select<br>Select<br>Click | Dropdown<br>Dropdown<br>Dropdown, with “Other…”<br>Link | Required / Required / Required / Automatic | **Category:** Shown when the status is Partners & Suppliers: Partners or Suppliers<br>**Group:** Only the groups that connect to this resource, most likely first (Display rules, “The groups a resource lists”)<br>**Name:** The cards of the chosen group, or a new card made with “Other…”<br>**Link symbol:** Beside the chosen name; a click opens the card | Three steps lead to the exact card: category, group, name |
| 7 | Activity<br>Link symbol | Activity<br>🔗 | Select<br>Click | Dropdown, with “Other…”<br>Link | Required / Automatic | **Activity:** Shown when the status is Needs Activity. The activities that have not ended at this card's Start date, with their category; an ended activity or category cannot be selected. When there is none, the list holds only “Other…”, which creates a new activity<br>**Link symbol:** Beside the chosen activity; a click opens it | The card is used by an activity |
| 8 | Status<br>Remove × | Status<br>× | Select<br>Click | Dropdown<br>Button | Optional / Button | **Status:** Added by +; the same options. Its own Category, Group, Name or Activity cells follow it, as above<br>**Remove ×:** Removes this status row and the cells that follow it | A card can depend on several things |
| 9 | Qty<br>Price<br>Currency<br>Frequency<br>Unit | Qty<br>Price<br>(none)<br>Frequency<br>hour | Type<br>Type<br>Select<br>Select<br>None (shown) | Number box (whole numbers, with decimals only when the unit is hour, metre, litre or kWh)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Dropdown<br>Read-only text | Optional / Required / Automatic / Required / Automatic | **Qty:** The number of identical items or people; a new card starts at 1. Total = Qty × price<br>**Price:** Shown when the status is Costs. The gross salary of one person; employer on-costs are a calculated line<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Shown when the status is Costs. Monthly, Per unit<br>**Unit:** hour. Shown when Frequency is Per unit; one option besides “unit”, so it is text | One line. A card without a price is incomplete: red glow, left out of every total |
| 10 | Allowance<br>Frequency | Allowance<br>Monthly | Type<br>None (shown) | Number box<br>Read-only text | Optional / Automatic | **Allowance:** An allowance given to people who work from home<br>**Frequency:** Monthly | The allowance is a payment to the person, so it sits on the people cards |
| 11 | Extra: Commission | Commission | Tick, then type | Checkbox and number box | Optional | A share of sales paid to the person (frequency % of Rev) | It depends on this one card, so it sits here |
| 12 | Extra: Bonus | Bonus | Tick, then type | Checkbox and number box | Optional | A payment above pay (frequency Annually) | It depends on this one card, so it sits here |
| 13 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 14 | Linked to | Linked to | Tick, then type | Checkboxes; with more than one ticked on a cost paid once or each period (a purchase priced per unit included), "How is it shared?" (dropdown: By the hours each one uses, By the revenue each one brings, In equal parts, My own split) and each Offering's percent beside it, a number box under My own split | Required | Default: by hours where the Offerings have Delivery cards, else by revenue. My own split totals 100%: a split short of it saves the card, leaves it out of the money figures and says so on the card (the Offerings field's red glow and the total line, "Total 80%: 20% left to share"). A cost paid per unit or as a share of revenue shows the ticks alone: each Offering pays it in full. Example: a monthly cost of 1,000 by the hours 70% and 30% sends 700 and 300 to the two offerings | The cost is attributed to each product, so the profitability of each is exact |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Monthly | Fixed | COGS | Pre-Operating Expense (time-dependent): written off, never capitalised |
| Per unit | Variable | COGS | Startup Expense (one-time): written off, never capitalised |

#### Activities

##### Offering > Activities > Production

**What it holds:** Making the offering: a production run linking machinery, materials, people and a contractor.

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Activity name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** From the Plan Start (before and after the opening). Inside the limits of its category<br>**End date:** Not before the start date, and inside the limits of its category. Left empty, the activity counts as one day | Placed after the name; set by the user |
| 3 | Group | Group | Select | Dropdown | Required | Production (Plan Start onward); Marketing (Plan Start onward); Sales & Customer (Opening Date onward). Each category shows its period, taken from the Plan Start and the Opening Date | The group files the activity; it gives no cost nature to anything linked |
| 4 | Team<br>Link symbol<br>+ | Team<br>🔗<br>+ | Select<br>Click<br>Click | Dropdown<br>Link<br>Button | Required / Automatic / Button | **Team** (once Performer; owner, 2026-11-16 20:22; its "i": "Who does this work: founders, staff, partners or suppliers."): its choices headed Founders, Staff (the place's Human Resources cards), Partners and Suppliers of the same place, each of the last three ending in "+ New … card", which makes that card, puts it in the row and opens it beside the activity. When a card stands for several people (its Qty), a number box picks how many take part, never more than the card holds<br>**Link symbol:** Beside a founder, staff, partner or supplier; a click opens its card, which lists the activities it works on<br>**+:** Adds another to the Team ("Add to Team") | Someone must carry it out |
| 5 | Resources<br>Resource<br>Units<br>Link symbol<br>+ | Resources<br>Resource<br>Units<br>🔗<br>+ | Tick<br>Select<br>Type<br>Click<br>Click | Checkbox<br>Dropdown<br>Number box (whole numbers)<br>Link<br>Button | Optional / Required / Optional / Automatic / Button | **Resources:** Ticking it opens the resource list<br>**Resource:** Shown when ticked: the resources of the place. A linked card's start date cannot be after the activity's start date when the activity has no end date, or after its end date when it has one<br>**Units:** Shown beside a resource that has units, never more than the resource has<br>**Link symbol:** Beside the resource; a click opens its card<br>**+:** Adds another resource | An activity depends on the resources it uses |
| 6 | Cost | Cost | None (shown) | Read-only text | Automatic | Shown after the last linked resource, with the estimated cost of each. It is named Total when more than 2 linked cards carry values. The card holds no price and no quantity | It presents; it does not hold |
| 7 | Responsible | Responsible | Tick, then select | Checkbox, then a dropdown of founders | Required | Hidden when there is one founder | Someone must answer for it |
| 8 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 9 | Linked to | Linked to | Tick | Checkboxes, one per offering | Optional | The offerings the activity serves | Connects the activity to its offerings |
| 10 | Completed | Completed | Tick | Checkbox | Optional | Ticking it freezes the card and files it under the grey Completed tile; All Tiles hides it by default | Closes finished work |

###### Behind the scenes (not shown on the card)

The activity card carries no cost and no cost nature, and no card takes its cost nature from it. The group is only a filing and a date rule. For reference, the nature usually met in that group: COGS.

##### Offering > Activities > Marketing

**What it holds:** Advertising and promotion: a campaign, a promotional event.

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Activity name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** From the Plan Start (before and after the opening). Inside the limits of its category<br>**End date:** Not before the start date, and inside the limits of its category. Left empty, the activity counts as one day | Placed after the name; set by the user |
| 3 | Group | Group | Select | Dropdown | Required | Production (Plan Start onward); Marketing (Plan Start onward); Sales & Customer (Opening Date onward). Each category shows its period, taken from the Plan Start and the Opening Date | The group files the activity; it gives no cost nature to anything linked |
| 4 | Team<br>Link symbol<br>+ | Team<br>🔗<br>+ | Select<br>Click<br>Click | Dropdown<br>Link<br>Button | Required / Automatic / Button | **Team** (once Performer; owner, 2026-11-16 20:22; its "i": "Who does this work: founders, staff, partners or suppliers."): its choices headed Founders, Staff (the place's Human Resources cards), Partners and Suppliers of the same place, each of the last three ending in "+ New … card", which makes that card, puts it in the row and opens it beside the activity. When a card stands for several people (its Qty), a number box picks how many take part, never more than the card holds<br>**Link symbol:** Beside a founder, staff, partner or supplier; a click opens its card, which lists the activities it works on<br>**+:** Adds another to the Team ("Add to Team") | Someone must carry it out |
| 5 | Resources<br>Resource<br>Units<br>Link symbol<br>+ | Resources<br>Resource<br>Units<br>🔗<br>+ | Tick<br>Select<br>Type<br>Click<br>Click | Checkbox<br>Dropdown<br>Number box (whole numbers)<br>Link<br>Button | Optional / Required / Optional / Automatic / Button | **Resources:** Ticking it opens the resource list<br>**Resource:** Shown when ticked: the resources of the place. A linked card's start date cannot be after the activity's start date when the activity has no end date, or after its end date when it has one<br>**Units:** Shown beside a resource that has units, never more than the resource has<br>**Link symbol:** Beside the resource; a click opens its card<br>**+:** Adds another resource | An activity depends on the resources it uses |
| 6 | Cost | Cost | None (shown) | Read-only text | Automatic | Shown after the last linked resource, with the estimated cost of each. It is named Total when more than 2 linked cards carry values. The card holds no price and no quantity | It presents; it does not hold |
| 7 | Responsible | Responsible | Tick, then select | Checkbox, then a dropdown of founders | Required | Hidden when there is one founder | Someone must answer for it |
| 8 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 9 | Linked to | Linked to | Tick | Checkboxes, one per offering | Optional | The offerings the activity serves | Connects the activity to its offerings |
| 10 | Completed | Completed | Tick | Checkbox | Optional | Ticking it freezes the card and files it under the grey Completed tile; All Tiles hides it by default | Closes finished work |

###### Behind the scenes (not shown on the card)

The activity card carries no cost and no cost nature, and no card takes its cost nature from it. The group is only a filing and a date rule. For reference, the nature usually met in that group: OpEx.

##### Offering > Activities > Sales & Customer

**What it holds:** Activities for and during the sale: a trade fair, a courier route.

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Activity name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** The Opening Date or later. Inside the limits of its category<br>**End date:** Not before the start date, and inside the limits of its category. Left empty, the activity counts as one day | Placed after the name; set by the user |
| 3 | Group | Group | Select | Dropdown | Required | Production (Plan Start onward); Marketing (Plan Start onward); Sales & Customer (Opening Date onward). Each category shows its period, taken from the Plan Start and the Opening Date | The group files the activity; it gives no cost nature to anything linked |
| 4 | Team<br>Link symbol<br>+ | Team<br>🔗<br>+ | Select<br>Click<br>Click | Dropdown<br>Link<br>Button | Required / Automatic / Button | **Team** (once Performer; owner, 2026-11-16 20:22; its "i": "Who does this work: founders, staff, partners or suppliers."): its choices headed Founders, Staff (the place's Human Resources cards), Partners and Suppliers of the same place, each of the last three ending in "+ New … card", which makes that card, puts it in the row and opens it beside the activity. When a card stands for several people (its Qty), a number box picks how many take part, never more than the card holds<br>**Link symbol:** Beside a founder, staff, partner or supplier; a click opens its card, which lists the activities it works on<br>**+:** Adds another to the Team ("Add to Team") | Someone must carry it out |
| 5 | Resources<br>Resource<br>Units<br>Link symbol<br>+ | Resources<br>Resource<br>Units<br>🔗<br>+ | Tick<br>Select<br>Type<br>Click<br>Click | Checkbox<br>Dropdown<br>Number box (whole numbers)<br>Link<br>Button | Optional / Required / Optional / Automatic / Button | **Resources:** Ticking it opens the resource list<br>**Resource:** Shown when ticked: the resources of the place. A linked card's start date cannot be after the activity's start date when the activity has no end date, or after its end date when it has one<br>**Units:** Shown beside a resource that has units, never more than the resource has<br>**Link symbol:** Beside the resource; a click opens its card<br>**+:** Adds another resource | An activity depends on the resources it uses |
| 6 | Cost | Cost | None (shown) | Read-only text | Automatic | Shown after the last linked resource, with the estimated cost of each. It is named Total when more than 2 linked cards carry values. The card holds no price and no quantity | It presents; it does not hold |
| 7 | Responsible | Responsible | Tick, then select | Checkbox, then a dropdown of founders | Required | Hidden when there is one founder | Someone must answer for it |
| 8 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 9 | Linked to | Linked to | Tick | Checkboxes, one per offering | Optional | The offerings the activity serves | Connects the activity to its offerings |
| 10 | Completed | Completed | Tick | Checkbox | Optional | Ticking it freezes the card and files it under the grey Completed tile; All Tiles hides it by default | Closes finished work |

###### Behind the scenes (not shown on the card)

The activity card carries no cost and no cost nature, and no card takes its cost nature from it. The group is only a filing and a date rule. For reference, the nature usually met in that group: COGS.

#### Partners

**A Partner or Supplier card of the Offering may also have** (owner, 2026-11-17; Questions 19, 14 and 16; reviewed 2026-11-19 16:52 UTC+2, 3.5), in its Team section before the Notes: **Hours a month they can give** -- a side number box, optional, read by Capacity & Delivery (the card's own row and bar), on a card whose people do part of the job (Contractors & Advisers, Technical Support, Creative & IT Services, or no group yet; never one charged as a share of revenue: `givesWorkingHours`); and, on a Supplier, **Weeks to deliver** (its key stays "Lead time (weeks)") -- a side number box with its "i", optional, added by Capacity & Delivery to the Calendar Time of the Offerings this supplier can hold up, on a Producers & Wholesalers or a Contractors & Advisers card, or one with no group yet (`LEAD_TIME_GROUPS`). A card that holds an answer keeps showing it. Neither is filled in for the founder (Questions 2, rule 6): no earlier answer says how many hours someone else can give or how long their orders take. On a Producers & Wholesalers or a Contractors & Advisers Supplier card (`PAID_TERMS_GROUPS`), also **Paid** (owner's go 2026-12-28 13:24 UTC+2, S1) -- a side dropdown with its "i", its terms by the Legal Entity's country (change 1, owner's go 2027-01-02 17:40 UTC+2; Research 25, "When suppliers are paid"): GB and IE On order, On delivery, 30 or 60 days after delivery; AU On order, On delivery, 7, 14 or 30 days; NZ On order, On delivery, the 20th of the following month; US, CA and a country not set yet On order, On delivery, 30 days. Every list ends with **Custom**, which shows **Custom (days)**, an XS number box of whole days after delivery, up to 120. On delivery is the default and is not saved. A term saved before that the country does not list shows as Custom with its days. Paid is read by the Financial Forecast's cash flow: days after delivery move each month's payment later and the balance sheet shows it as Payments due to suppliers, On order pays the Weeks to deliver ahead as a Prepaid expense. The cost itself stays in the month it falls. A CONTRACTOR BY HOW THEY CHARGE (change 2): a Contractors & Advisers card priced Per project asks Weeks to deliver and the Payment plan, which says when they are paid, and no Hours or Paid; one priced Per hour or Per day asks the Hours and Paid, and no Weeks. The "i" of each says which price asks it. A card that holds an answer keeps showing it.

##### Offering > Partners > Revenue Partners > Revenue Partners

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| % of Rev, Per project | Cost option and billing type | created by channel template T10 |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Partner name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Group | Group | Select | Dropdown | Required | Revenue Partners, Accreditation Bodies | The group sets the defaults of the card |
| 4 | Cost option | Cost option | Select | Dropdown | Required | **Cost option:** Affiliate networks & influencer commissions (Percentage); Sales agents & B2B brokers (Percentage) The option locks the Frequency, which says how it is charged (change 8) | One choice routes the cost |
| 5 | Price<br>Currency<br>Frequency | Price<br>(none)<br>Frequency | Type<br>Select<br>Select | Number box (decimal)<br>Searchable dropdown, no label<br>Dropdown | Required / Automatic / Required | **Price:** The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** % of Rev, Per project | One line. A card without a price is incomplete: red glow, left out of every total |
| 6 | Payment Plan<br>Plan | Payment Plan<br>(none) | Tick<br>Select | Checkbox<br>Dropdown, no label | Optional / Required | **Payment Plan:** Shown when the Frequency is Per project. Unticked means paid in full. Ticking it opens the plan<br>**Plan:** Shown when ticked: Deposit & Balance; Instalments; Milestones | It decides when the cash leaves, not the cost |
| 7 | Deposit %<br>Balance date | Deposit %<br>Balance date | Type<br>Pick a date | Number box (%)<br>Calendar | Required / Required | **Deposit %:** Shown for Deposit & Balance. The share paid at the Start date; the rest is the balance<br>**Balance date:** Shown for Deposit & Balance. Defaults to the End date; it can be any date, for example a stage | Two dates: the first is the Start date |
| 8 | Instalments<br>Instalment lines | Instalments<br>Instalment lines | Type<br>Pick a date | Number box (whole numbers)<br>Calendars and number boxes | Required / Automatic | **Instalments:** Shown for Instalments. The number of fixed payments between the Start and End dates; both dates are needed<br>**Instalment lines:** The app sets equal dates and amounts; the user may move the dates and edit or round the amounts | Equal payments over the period, adjustable |
| 9 | Milestone<br>Milestone %<br>Milestone date<br>+ | Milestone<br>Milestone %<br>Milestone date<br>+ | Type<br>Type<br>Pick a date<br>Click | Text box<br>Number box (%)<br>Calendar<br>Button | Required / Required / Required / Button | **Milestone:** Shown for Milestones. The title of a stage; more detail goes in the Description<br>**Milestone %:** The share paid at this stage<br>**Milestone date:** Set by the user, beside the %<br>**+:** Adds another milestone, until the total is 100% | Payment tied to stages of the work |
| 10 | Rate override | Rate override | Type | Number box (%) | Optional | Shown when the billing type is Percentage; the default comes from Settings | A special deal may differ |
| 11 | Responsible | Responsible | Tick, then select | Checkbox, then a dropdown of founders | Required | Hidden when there is one founder | Someone must coordinate the work |
| 12 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** The organisation, the contact and the terms of the agreement may be written here<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 13 | Linked to | Linked to | Tick, then type | Checkboxes; with more than one ticked on a cost paid once or each period (a purchase priced per unit included), "How is it shared?" (dropdown: By the hours each one uses, By the revenue each one brings, In equal parts, My own split) and each Offering's percent beside it, a number box under My own split | Required | Default: by hours where the Offerings have Delivery cards, else by revenue. My own split totals 100%: a split short of it saves the card, leaves it out of the money figures and says so on the card (the Offerings field's red glow and the total line, "Total 80%: 20% left to share"). A cost paid per unit or as a share of revenue shows the ticks alone: each Offering pays it in full. Example: a monthly cost of 1,000 by the hours 70% and 30% sends 700 and 300 to the two offerings | The cost is attributed to each product, so the profitability of each is exact |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| % of Rev | Variable | COGS: a calculated line linked to the revenue | COGS: a calculated line (a fee on pre-sales is never charged to the startup fund) |
| Per project | Variable (grows with the number of jobs) | COGS | Startup Expense (one-time): written off, never capitalised |

##### Offering > Partners > Accreditation Bodies > Accreditation Bodies

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Annually | None | assessments and audits are Certificates cards |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Partner name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Group | Group | Select | Dropdown | Required | Revenue Partners, Accreditation Bodies | The group sets the defaults of the card |
| 4 | Price<br>Currency<br>Frequency | Price<br>(none)<br>Annually | Type<br>Select<br>None (shown) | Number box (decimal)<br>Searchable dropdown, no label<br>Read-only text | Required / Automatic / Automatic | **Price:** The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Annually. A list with one option is shown as text | One line. A card without a price is incomplete: red glow, left out of every total |
| 5 | Responsible | Responsible | Tick, then select | Checkbox, then a dropdown of founders | Required | Hidden when there is one founder | Someone must coordinate the work |
| 6 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** The organisation, the contact and the terms of the agreement may be written here<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 7 | Linked to | Linked to | Tick, then type | Checkboxes; with more than one ticked on a cost paid once or each period (a purchase priced per unit included), "How is it shared?" (dropdown: By the hours each one uses, By the revenue each one brings, In equal parts, My own split) and each Offering's percent beside it, a number box under My own split | Required | Default: by hours where the Offerings have Delivery cards, else by revenue. My own split totals 100%: a split short of it saves the card, leaves it out of the money figures and says so on the card (the Offerings field's red glow and the total line, "Total 80%: 20% left to share"). A cost paid per unit or as a share of revenue shows the ticks alone: each Offering pays it in full. Example: a monthly cost of 1,000 by the hours 70% and 30% sends 700 and 300 to the two offerings | The cost is attributed to each product, so the profitability of each is exact |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Annually | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |

#### Suppliers

##### Offering > Suppliers > Producers & Wholesalers > Producers & Wholesalers

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Per unit | Minimum order (not on a price Per order); Delivery charge, then Free over once a charge is typed; Imported, then Duties on import and Clearance & handling; Sending to customers (where the maker sends) | feeds Materials & Stock |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Supplier name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Group | Group | Select | Dropdown | Required | Producers & Wholesalers, Logistics & Fulfilment, Contractors & Advisers, Agencies & Influencers, Venues & Organisers, Landlords, Leasing & Warehouses, Platforms & Payments. The groups the Offerings’ forms call for come first: Producers & Wholesalers and Logistics & Fulfilment for a physical product, Venues & Organisers for a class, Platforms & Payments for a digital product; the card’s own Offerings decide, or every Offering while it serves none. Nothing is hidden. Its "i" says “The groups offered follow your Offerings.” (change 9) | The group sets the defaults of the card |
| 4 | Price<br>Currency<br>Frequency<br>Unit | Price<br>(none)<br>Per unit<br>(none) | Type<br>Select<br>None (shown)<br>Select | Number box (decimal)<br>Searchable dropdown, no label<br>Read-only text<br>Dropdown, no label | Required / Automatic / Automatic / Required | **Price:** The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Per unit. A list with one option is shown as text<br>**Unit:** Shown when Frequency is Per unit. kg, metre, piece, order, unit. The list follows the group and always includes “unit” | One line. A card without a price is incomplete: red glow, left out of every total |
| 5 | Extra: Minimum order | Minimum order | Tick, then type | Checkbox and number box | Optional | A floor: if a purchase is needed and the volume is below it, the month uses the minimum; the excess carries over as stock (frequency Per unit (minimum)). Counted in the unit of the card’s Per unit price, "Minimum order (kg)"; not asked on a price Per order, where a minimum counts no goods, unless a figure is typed (owner, 2027-01-01, `minimumOrderShown`) | It depends on this one card, so it sits here |
| 6 | Extra: Delivery charge | Delivery charge (£) | Tick, then type | Checkbox and number box | Optional | The supplier’s charge to deliver an order to you (an order). Charged once for its orders placed in a month, in the month they are delivered, as a cost of sales, and paid on its Paid terms (S2, owner’s pick 2026-12-29 00:26 UTC+2) | It depends on this one card, so it sits here |
| 7 | Extra: Free over | Free over (£) | Tick, then type | Checkbox and number box | Optional | The order value from which the supplier delivers free: a month’s orders that reach it pay no Delivery charge. Empty always charges (S2). Shown once a Delivery charge is typed, or a figure is typed here (change 4, owner’s go 2027-01-02 17:40 UTC+2) | It depends on this one card, so it sits here |
| 8 | Imported | Imported | Tick | Checkbox | Optional | The goods come from another country. Ticking it shows Duties on import and Clearance & handling; unticking it clears them. Shown ticked where a duty or a clearance is already typed (change 4) | Only imported goods pay duties, so the two are asked only then |
| 9 | Extra: Duties on import | Duties on import (%) | Tick, then type | Checkbox and number box | Optional | Customs duty, excise and levies together, as one rate of the goods’ cost (frequency % of cost). Shown once Imported is ticked. A Customs duty and Other duties saved before read as one rate, their sum | It depends on this one card, so it sits here |
| 10 | Extra: Clearance & handling | Clearance & handling (£) | Tick, then type | Checkbox and number box | Optional | Customs-broker, port and inspection fees (frequency Per project (shipment)). Shown once Imported is ticked | It depends on this one card, so it sits here |
| 11 | Extra: Sending to customers | Sending to customers (£) | Tick, then type | Checkbox and number box | Optional | The maker’s charge for each order it sends to your customers (frequency Per order). Shown when an Offering it serves is sent by the maker (Who sends it to your customers? The maker), or a figure is typed (M1, owner’s go 2026-12-28 13:24 UTC+2) | It depends on this one card, so it sits here |
| 12 | Responsible | Responsible | Tick, then select | Checkbox, then a dropdown of founders | Required | Hidden when there is one founder | Someone must coordinate the work |
| 13 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** The supplier, the contact, the terms and the lead time may be written here<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 14 | Linked to | Linked to | Tick, then type | Checkboxes; with more than one ticked on a cost paid once or each period (a purchase priced per unit included), "How is it shared?" (dropdown: By the hours each one uses, By the revenue each one brings, In equal parts, My own split) and each Offering's percent beside it, a number box under My own split | Required | Default: by hours where the Offerings have Delivery cards, else by revenue. My own split totals 100%: a split short of it saves the card, leaves it out of the money figures and says so on the card (the Offerings field's red glow and the total line, "Total 80%: 20% left to share"). A cost paid per unit or as a share of revenue shows the ticks alone: each Offering pays it in full. Example: a monthly cost of 1,000 by the hours 70% and 30% sends 700 and 300 to the two offerings | The cost is attributed to each product, so the profitability of each is exact |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Per unit | Variable | COGS | Startup Expense (one-time): written off, never capitalised |

##### Offering > Suppliers > Logistics & Fulfilment > Logistics & Fulfilment

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Per unit, Monthly | Cost option, one per card, which sets the unit | created by channel template T9 with the price blank |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Supplier name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Group | Group | Select | Dropdown | Required | Producers & Wholesalers, Logistics & Fulfilment, Contractors & Advisers, Agencies & Influencers, Venues & Organisers, Landlords, Leasing & Warehouses, Platforms & Payments. The groups the Offerings’ forms call for come first: Producers & Wholesalers and Logistics & Fulfilment for a physical product, Venues & Organisers for a class, Platforms & Payments for a digital product; the card’s own Offerings decide, or every Offering while it serves none. Nothing is hidden. Its "i" says “The groups offered follow your Offerings.” (change 9) | The group sets the defaults of the card |
| 4 | Cost option | Cost option | Select | Dropdown | Required | Per parcel (Per parcel, counted once an order); Per pallet; Fulfilment per order; Monthly fee. The option sets the unit, so Charged is text. A Flat per parcel or By weight or zone saved before reads as Per parcel, a Fulfilment per item as Fulfilment per order, a Monthly flat fee as Monthly fee, the figure the same (change 5). The fuel surcharge and account fee are part of the price entered | A courier is priced one way per card |
| 5 | Price<br>Currency<br>Frequency<br>Unit | Price<br>(none)<br>Frequency<br>(none) | Type<br>Select<br>Select<br>Select | Number box (decimal)<br>Searchable dropdown, no label<br>Dropdown<br>Dropdown, no label | Required / Automatic / Required / Required | **Price:** The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Per unit, Monthly<br>**Unit:** Shown when Frequency is Per unit. parcel, pallet, order, unit. The list follows the group and always includes “unit” | One line. A card without a price is incomplete: red glow, left out of every total |
| 6 | Responsible | Responsible | Tick, then select | Checkbox, then a dropdown of founders | Required | Hidden when there is one founder | Someone must coordinate the work |
| 7 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** The supplier, the contact, the terms and the lead time may be written here<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 8 | Linked to | Linked to | Tick, then type | Checkboxes; with more than one ticked on a cost paid once or each period (a purchase priced per unit included), "How is it shared?" (dropdown: By the hours each one uses, By the revenue each one brings, In equal parts, My own split) and each Offering's percent beside it, a number box under My own split | Required | Default: by hours where the Offerings have Delivery cards, else by revenue. My own split totals 100%: a split short of it saves the card, leaves it out of the money figures and says so on the card (the Offerings field's red glow and the total line, "Total 80%: 20% left to share"). A cost paid per unit or as a share of revenue shows the ticks alone: each Offering pays it in full. Example: a monthly cost of 1,000 by the hours 70% and 30% sends 700 and 300 to the two offerings | The cost is attributed to each product, so the profitability of each is exact |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Per unit | Variable | COGS | Startup Expense (one-time): written off, never capitalised |
| Monthly | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |

Semi-variable when a percentage and a fixed part are both present on the card.

##### Offering > Suppliers > Contractors & Advisers > Contractors & Advisers

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Per project, Per unit | None | Outsourced work on an offering |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Supplier name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Group | Group | Select | Dropdown | Required | Producers & Wholesalers, Logistics & Fulfilment, Contractors & Advisers, Agencies & Influencers, Venues & Organisers, Landlords, Leasing & Warehouses, Platforms & Payments. The groups the Offerings’ forms call for come first: Producers & Wholesalers and Logistics & Fulfilment for a physical product, Venues & Organisers for a class, Platforms & Payments for a digital product; the card’s own Offerings decide, or every Offering while it serves none. Nothing is hidden. Its "i" says “The groups offered follow your Offerings.” (change 9) | The group sets the defaults of the card |
| 4 | Price<br>Currency<br>Frequency<br>Unit | Price<br>(none)<br>Frequency<br>(none) | Type<br>Select<br>Select<br>Select | Number box (decimal)<br>Searchable dropdown, no label<br>Dropdown<br>Dropdown, no label | Required / Automatic / Required / Required | **Price:** The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Per project, Per unit<br>**Unit:** Shown when Frequency is Per unit. hour, day, unit. The list follows the group and always includes “unit” | One line. A card without a price is incomplete: red glow, left out of every total |
| 5 | Payment Plan<br>Plan | Payment Plan<br>(none) | Tick<br>Select | Checkbox<br>Dropdown, no label | Optional / Required | **Payment Plan:** Shown when the Frequency is Per project. Unticked means paid in full. Ticking it opens the plan<br>**Plan:** Shown when ticked: Deposit & Balance; Instalments; Milestones | It decides when the cash leaves, not the cost |
| 6 | Deposit %<br>Balance date | Deposit %<br>Balance date | Type<br>Pick a date | Number box (%)<br>Calendar | Required / Required | **Deposit %:** Shown for Deposit & Balance. The share paid at the Start date; the rest is the balance<br>**Balance date:** Shown for Deposit & Balance. Defaults to the End date; it can be any date, for example a stage | Two dates: the first is the Start date |
| 7 | Instalments<br>Instalment lines | Instalments<br>Instalment lines | Type<br>Pick a date | Number box (whole numbers)<br>Calendars and number boxes | Required / Automatic | **Instalments:** Shown for Instalments. The number of fixed payments between the Start and End dates; both dates are needed<br>**Instalment lines:** The app sets equal dates and amounts; the user may move the dates and edit or round the amounts | Equal payments over the period, adjustable |
| 8 | Milestone<br>Milestone %<br>Milestone date<br>+ | Milestone<br>Milestone %<br>Milestone date<br>+ | Type<br>Type<br>Pick a date<br>Click | Text box<br>Number box (%)<br>Calendar<br>Button | Required / Required / Required / Button | **Milestone:** Shown for Milestones. The title of a stage; more detail goes in the Description<br>**Milestone %:** The share paid at this stage<br>**Milestone date:** Set by the user, beside the %<br>**+:** Adds another milestone, until the total is 100% | Payment tied to stages of the work |
| 9 | Responsible | Responsible | Tick, then select | Checkbox, then a dropdown of founders | Required | Hidden when there is one founder | Someone must coordinate the work |
| 10 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** The supplier, the contact, the terms and the lead time may be written here<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 11 | Linked to | Linked to | Tick, then type | Checkboxes; with more than one ticked on a cost paid once or each period (a purchase priced per unit included), "How is it shared?" (dropdown: By the hours each one uses, By the revenue each one brings, In equal parts, My own split) and each Offering's percent beside it, a number box under My own split | Required | Default: by hours where the Offerings have Delivery cards, else by revenue. My own split totals 100%: a split short of it saves the card, leaves it out of the money figures and says so on the card (the Offerings field's red glow and the total line, "Total 80%: 20% left to share"). A cost paid per unit or as a share of revenue shows the ticks alone: each Offering pays it in full. Example: a monthly cost of 1,000 by the hours 70% and 30% sends 700 and 300 to the two offerings | The cost is attributed to each product, so the profitability of each is exact |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Per project | Variable (grows with the number of jobs) | COGS | Startup Expense (one-time): written off, never capitalised |
| Per unit | Variable | COGS | Startup Expense (one-time): written off, never capitalised |

##### Offering > Suppliers > Agencies & Influencers > Agencies & Influencers

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Per project, Monthly | Cost options, one per card | created by channel template T4 with the price blank |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Supplier name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Group | Group | Select | Dropdown | Required | Producers & Wholesalers, Logistics & Fulfilment, Contractors & Advisers, Agencies & Influencers, Venues & Organisers, Landlords, Leasing & Warehouses, Platforms & Payments. The groups the Offerings’ forms call for come first: Producers & Wholesalers and Logistics & Fulfilment for a physical product, Venues & Organisers for a class, Platforms & Payments for a digital product; the card’s own Offerings decide, or every Offering while it serves none. Nothing is hidden. Its "i" says “The groups offered follow your Offerings.” (change 9) | The group sets the defaults of the card |
| 4 | Cost option | Cost option | Select | Dropdown | Required | Campaign fee; Monthly fee; Per post. A Monthly budget or Retainer saved before reads as Monthly fee (change 6). Campaign details: objective, platform, dates, audience, target result may be written in the Description | A courier or a campaign is priced one way per card |
| 5 | Price<br>Currency<br>Frequency | Price<br>(none)<br>Frequency | Type<br>Select<br>Select | Number box (decimal)<br>Searchable dropdown, no label<br>Dropdown | Required / Automatic / Required | **Price:** The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Per project, Monthly | One line. A card without a price is incomplete: red glow, left out of every total |
| 6 | Payment Plan<br>Plan | Payment Plan<br>(none) | Tick<br>Select | Checkbox<br>Dropdown, no label | Optional / Required | **Payment Plan:** Shown when the Frequency is Per project. Unticked means paid in full. Ticking it opens the plan<br>**Plan:** Shown when ticked: Deposit & Balance; Instalments; Milestones | It decides when the cash leaves, not the cost |
| 7 | Deposit %<br>Balance date | Deposit %<br>Balance date | Type<br>Pick a date | Number box (%)<br>Calendar | Required / Required | **Deposit %:** Shown for Deposit & Balance. The share paid at the Start date; the rest is the balance<br>**Balance date:** Shown for Deposit & Balance. Defaults to the End date; it can be any date, for example a stage | Two dates: the first is the Start date |
| 8 | Instalments<br>Instalment lines | Instalments<br>Instalment lines | Type<br>Pick a date | Number box (whole numbers)<br>Calendars and number boxes | Required / Automatic | **Instalments:** Shown for Instalments. The number of fixed payments between the Start and End dates; both dates are needed<br>**Instalment lines:** The app sets equal dates and amounts; the user may move the dates and edit or round the amounts | Equal payments over the period, adjustable |
| 9 | Milestone<br>Milestone %<br>Milestone date<br>+ | Milestone<br>Milestone %<br>Milestone date<br>+ | Type<br>Type<br>Pick a date<br>Click | Text box<br>Number box (%)<br>Calendar<br>Button | Required / Required / Required / Button | **Milestone:** Shown for Milestones. The title of a stage; more detail goes in the Description<br>**Milestone %:** The share paid at this stage<br>**Milestone date:** Set by the user, beside the %<br>**+:** Adds another milestone, until the total is 100% | Payment tied to stages of the work |
| 10 | Responsible | Responsible | Tick, then select | Checkbox, then a dropdown of founders | Required | Hidden when there is one founder | Someone must coordinate the work |
| 11 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** The supplier, the contact, the terms and the lead time may be written here<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 12 | Linked to | Linked to | Tick, then type | Checkboxes; with more than one ticked on a cost paid once or each period (a purchase priced per unit included), "How is it shared?" (dropdown: By the hours each one uses, By the revenue each one brings, In equal parts, My own split) and each Offering's percent beside it, a number box under My own split | Required | Default: by hours where the Offerings have Delivery cards, else by revenue. My own split totals 100%: a split short of it saves the card, leaves it out of the money figures and says so on the card (the Offerings field's red glow and the total line, "Total 80%: 20% left to share"). A cost paid per unit or as a share of revenue shows the ticks alone: each Offering pays it in full. Example: a monthly cost of 1,000 by the hours 70% and 30% sends 700 and 300 to the two offerings | The cost is attributed to each product, so the profitability of each is exact |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Per project | Variable (grows with the number of jobs) | COGS | Startup Expense (one-time): written off, never capitalised |
| Monthly | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |

##### Offering > Suppliers > Venues & Organisers > Venues & Organisers

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Per project | None | Site Hire |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Supplier name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Group | Group | Select | Dropdown | Required | Producers & Wholesalers, Logistics & Fulfilment, Contractors & Advisers, Agencies & Influencers, Venues & Organisers, Landlords, Leasing & Warehouses, Platforms & Payments. The groups the Offerings’ forms call for come first: Producers & Wholesalers and Logistics & Fulfilment for a physical product, Venues & Organisers for a class, Platforms & Payments for a digital product; the card’s own Offerings decide, or every Offering while it serves none. Nothing is hidden. Its "i" says “The groups offered follow your Offerings.” (change 9) | The group sets the defaults of the card |
| 4 | Price<br>Currency<br>Frequency | Price<br>(none)<br>Per project | Type<br>Select<br>None (shown) | Number box (decimal)<br>Searchable dropdown, no label<br>Read-only text | Required / Automatic / Automatic | **Price:** The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Per project. A list with one option is shown as text | One line. A card without a price is incomplete: red glow, left out of every total |
| 5 | Payment Plan<br>Plan | Payment Plan<br>(none) | Tick<br>Select | Checkbox<br>Dropdown, no label | Optional / Required | **Payment Plan:** Shown when the Frequency is Per project. Unticked means paid in full. Ticking it opens the plan<br>**Plan:** Shown when ticked: Deposit & Balance; Instalments; Milestones | It decides when the cash leaves, not the cost |
| 6 | Deposit %<br>Balance date | Deposit %<br>Balance date | Type<br>Pick a date | Number box (%)<br>Calendar | Required / Required | **Deposit %:** Shown for Deposit & Balance. The share paid at the Start date; the rest is the balance<br>**Balance date:** Shown for Deposit & Balance. Defaults to the End date; it can be any date, for example a stage | Two dates: the first is the Start date |
| 7 | Instalments<br>Instalment lines | Instalments<br>Instalment lines | Type<br>Pick a date | Number box (whole numbers)<br>Calendars and number boxes | Required / Automatic | **Instalments:** Shown for Instalments. The number of fixed payments between the Start and End dates; both dates are needed<br>**Instalment lines:** The app sets equal dates and amounts; the user may move the dates and edit or round the amounts | Equal payments over the period, adjustable |
| 8 | Milestone<br>Milestone %<br>Milestone date<br>+ | Milestone<br>Milestone %<br>Milestone date<br>+ | Type<br>Type<br>Pick a date<br>Click | Text box<br>Number box (%)<br>Calendar<br>Button | Required / Required / Required / Button | **Milestone:** Shown for Milestones. The title of a stage; more detail goes in the Description<br>**Milestone %:** The share paid at this stage<br>**Milestone date:** Set by the user, beside the %<br>**+:** Adds another milestone, until the total is 100% | Payment tied to stages of the work |
| 9 | Responsible | Responsible | Tick, then select | Checkbox, then a dropdown of founders | Required | Hidden when there is one founder | Someone must coordinate the work |
| 10 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** The supplier, the contact, the terms and the lead time may be written here<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 11 | Linked to | Linked to | Tick, then type | Checkboxes; with more than one ticked on a cost paid once or each period (a purchase priced per unit included), "How is it shared?" (dropdown: By the hours each one uses, By the revenue each one brings, In equal parts, My own split) and each Offering's percent beside it, a number box under My own split | Required | Default: by hours where the Offerings have Delivery cards, else by revenue. My own split totals 100%: a split short of it saves the card, leaves it out of the money figures and says so on the card (the Offerings field's red glow and the total line, "Total 80%: 20% left to share"). A cost paid per unit or as a share of revenue shows the ticks alone: each Offering pays it in full. Example: a monthly cost of 1,000 by the hours 70% and 30% sends 700 and 300 to the two offerings | The cost is attributed to each product, so the profitability of each is exact |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Per project | Step (a job-sized amount) | COGS | Startup Expense (one-time): written off, never capitalised |

##### Offering > Suppliers > Landlords, Leasing & Warehouses > Landlords, Leasing & Warehouses

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| Monthly, Per unit (pallet) | Cost option: Lease of a unit (Deposit; Service charge; the property tax), Pallet storage (Handling per pallet), Vehicle lease (Road tax); with none chosen, by what is connected | holds the rent of a rented Workshop & Storage card, or the lease of a Delivery Vehicles card, and shows the link to it |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Supplier name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Group | Group | Select | Dropdown | Required | Producers & Wholesalers, Logistics & Fulfilment, Contractors & Advisers, Agencies & Influencers, Venues & Organisers, Landlords, Leasing & Warehouses, Platforms & Payments. The groups the Offerings’ forms call for come first: Producers & Wholesalers and Logistics & Fulfilment for a physical product, Venues & Organisers for a class, Platforms & Payments for a digital product; the card’s own Offerings decide, or every Offering while it serves none. Nothing is hidden. Its "i" says “The groups offered follow your Offerings.” (change 9) | The group sets the defaults of the card |
| 4 | Cost option | Cost option | Select | Dropdown | Optional | Lease of a unit (Monthly); Pallet storage (Per pallet); Vehicle lease (Monthly). It says what is rented, and so which extras the card asks (change 3, owner's go 2027-01-02 17:40 UTC+2). With none chosen, what is connected decides: a rented space a lease, a rented vehicle a vehicle lease | One choice says what is rented |
| 4a | Qty<br>Price<br>Currency<br>Frequency | Qty<br>Price<br>(none)<br>Monthly | Type<br>Type<br>Select<br>None (shown) | Number box (whole numbers)<br>Number box (decimal)<br>Searchable dropdown, no label<br>Read-only text | Required / Required / Automatic / Automatic | **Qty:** Shown when a vehicle is connected. The number of vehicles leased; placed before the price<br>**Price:** The rent or lease of the connected space or vehicle<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** Monthly. A list with one option is shown as text | One line. A card without a price is incomplete: red glow, left out of every total |
| 5 | Extra: Deposit | Deposit | Tick, then type | Checkbox and number box | Optional | A refundable sum held until the space is returned (frequency One-time). Asked for a Lease of a unit, or a connected Workshop & Storage card with no option chosen | It depends on the connected workspace |
| 6 | Extra: Service charge | Service charge | Tick, then type | Checkbox and number box | Optional | Shared services beside the rent (frequency Monthly). Asked for a Lease of a unit, or a connected Workshop & Storage card with no option chosen | It depends on the connected workspace |
| 7 | Extra: Commercial property tax | Business rates (GB), Commercial rates (IE), Property tax (US, CA), Council rates (AU, NZ) | Tick, then type | Checkbox and number box | Optional | The local tax on commercial premises (frequency Annually), named as the country names it (extraLabelOf). Asked for a Lease of a unit, or a connected Workshop & Storage card with no option chosen | It depends on the connected workspace |
| 8 | Extra: Handling per pallet | Handling per pallet | Tick, then type | Checkbox and number box | Optional | The charge for each pallet moved in or out (frequency Per unit (pallet)). Asked for Pallet storage; a figure typed before on a rented workshop's landlord stays and counts (change 3) | It depends on the connected workspace |
| 9 | Extra: Road tax | Road tax | Tick, then type | Checkbox and number box | Optional | The yearly tax for using a leased vehicle (frequency Annually). Asked for a Vehicle lease, or a connected Delivery Vehicles card with no option chosen | A leased vehicle has no utilities or property tax, so only the road tax shows |
| 10 | Responsible | Responsible | Tick, then select | Checkbox, then a dropdown of founders | Required | Hidden when there is one founder | Someone must coordinate the work |
| 11 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** The supplier, the contact, the terms and the lead time may be written here<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 12 | Linked to | Linked to | Tick, then type | Checkboxes; with more than one ticked on a cost paid once or each period (a purchase priced per unit included), "How is it shared?" (dropdown: By the hours each one uses, By the revenue each one brings, In equal parts, My own split) and each Offering's percent beside it, a number box under My own split | Required | Default: by hours where the Offerings have Delivery cards, else by revenue. My own split totals 100%: a split short of it saves the card, leaves it out of the money figures and says so on the card (the Offerings field's red glow and the total line, "Total 80%: 20% left to share"). A cost paid per unit or as a share of revenue shows the ticks alone: each Offering pays it in full. Example: a monthly cost of 1,000 by the hours 70% and 30% sends 700 and 300 to the two offerings | The cost is attributed to each product, so the profitability of each is exact |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| Monthly | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |

##### Offering > Suppliers > Platforms & Payments > Platforms & Payments

| Frequencies offered | Extras or options | Links and generated cards |
|---|---|---|
| % of Rev, Per unit, Monthly | Cost option and billing type | the rates come from the Channel Fee Table; created by channel templates T2 and T3 |

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Supplier name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Start date<br>End date | Start date<br>End date | Pick a date<br>Pick a date | Calendar<br>Calendar | Required / Optional | **Start date:** Places the cost in a month of the cash flow<br>**End date:** When a subscription or lease ends, or an asset is sold (depreciation stops) | Placed after the name; places the cost in time |
| 3 | Group | Group | Select | Dropdown | Required | Producers & Wholesalers, Logistics & Fulfilment, Contractors & Advisers, Agencies & Influencers, Venues & Organisers, Landlords, Leasing & Warehouses, Platforms & Payments. The groups the Offerings’ forms call for come first: Producers & Wholesalers and Logistics & Fulfilment for a physical product, Venues & Organisers for a class, Platforms & Payments for a digital product; the card’s own Offerings decide, or every Offering while it serves none. Nothing is hidden. Its "i" says “The groups offered follow your Offerings.” (change 9) | The group sets the defaults of the card |
| 4 | Cost option | Cost option | Select | Dropdown | Required | **Cost option:** Fee on each sale (Percentage); SaaS plan (Fixed amount, Monthly). A Payment gateway or Marketplace or delivery platform saved before reads as Fee on each sale, the figure the same (change 7). The forecast files a fee on each sale under Bank and payment charges, or under Advertising and marketing where the card names a marketplace or a booking site. The option locks the Frequency, which says how it is charged (change 8) | One choice routes the cost |
| 5 | Price<br>Currency<br>Frequency<br>Unit | Price<br>(none)<br>Frequency<br>(none) | Type<br>Select<br>Select<br>Select | Number box (decimal)<br>Searchable dropdown, no label<br>Dropdown<br>Dropdown, no label | Required / Automatic / Required / Required | **Price:** The price of one unit, one item or one period<br>**Currency:** The user may change it. The organisation's currency by default<br>**Frequency:** % of Rev, Per unit, Monthly<br>**Unit:** Shown when Frequency is Per unit. order, transaction, unit. The list follows the group and always includes “unit”<br>**Rate (%):** where the card’s name finds its row in the Channel Fee Table, the table’s rate shows grey in the empty cell and counts; a rate typed is the founder’s own deal and replaces it, and the table’s fixed fee each order still counts (change 10) | One line. A card without a price is incomplete: red glow, left out of every total |
| 6 | Responsible | Responsible | Tick, then select | Checkbox, then a dropdown of founders | Required | Hidden when there is one founder | Someone must coordinate the work |
| 7 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** The supplier, the contact, the terms and the lead time may be written here<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |
| 8 | Linked to | Linked to | Tick, then type | Checkboxes; with more than one ticked on a cost paid once or each period (a purchase priced per unit included), "How is it shared?" (dropdown: By the hours each one uses, By the revenue each one brings, In equal parts, My own split) and each Offering's percent beside it, a number box under My own split | Required | Default: by hours where the Offerings have Delivery cards, else by revenue. My own split totals 100%: a split short of it saves the card, leaves it out of the money figures and says so on the card (the Offerings field's red glow and the total line, "Total 80%: 20% left to share"). A cost paid per unit or as a share of revenue shows the ticks alone: each Offering pays it in full. Example: a monthly cost of 1,000 by the hours 70% and 30% sends 700 and 300 to the two offerings | The cost is attributed to each product, so the profitability of each is exact |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| % of Rev | Variable | COGS: a calculated line linked to the revenue | COGS: a calculated line (a fee on pre-sales is never charged to the startup fund) |
| Per unit | Variable | COGS | Startup Expense (one-time): written off, never capitalised |
| Monthly | Fixed | OpEx | Pre-Operating Expense (time-dependent): written off, never capitalised |

Semi-variable when a percentage and a fixed part are both present on the card.

<a id="channel-cards"></a>

### Channel cards

#### How a channel-made card looks in the app

The app has no per-template cards yet: the only generator on Customer Engagement is the “+ Add expenses” button of a channel. It makes one blank Resource card in Offering > Resources, linked to the channel. Name, price, frequency and status are all empty. On Infrastructure & Capability the card is teal and has these differences from a card the user makes:

- The name is not typed on Infrastructure & Capability: it is a button that opens the channel on Customer Engagement, where the name is edited.
- There is no × (remove); the card is removed from the channel cell on Customer Engagement, which also removes it from Infrastructure & Capability.
- There is no Category row (the Category tile is “Channel”) and the Group is “Channel”, not a group of the list above.
- Status, Qty, price, Frequency, Linked to and Description behave as on any Offering resource.
- On Customer Engagement the channel shows the card with its name, its cost button (for example “£150 a month” or “No cost yet”) and its linked actions.

#### What the templates below would add

A card made from a channel template would have the layout of its group's card above. It would differ only in two ways: its price is blank, so it is incomplete until priced, and it carries a link to the channel and its actions, with the channel's colour. The user can also create the same card directly, with no channel at all: the channel link is an extra, not a condition. The link to the channel is shown as the link symbol 🔗 beside the name, like every other link. The templates T1 to T12 (T11 is not used), the group each one uses and its drivers are in Part D, section 11.

<a id="legal-entity-expense-card"></a>

### Legal Entity expense card

Shown in All Tiles under “Legal expenses”. It records registrations and their expenses only. **An expense the app made from a rule** (Questions 10, stage 1: an incorporation, a confirmation statement's fee) carries its rule's id and the official fee; while the cost is that fee, a muted line under the row says "Official fee, checked 19 Nov 2026", its source a link; removed, it stays removed (`dismissedStarts`). It belongs to the company, not to an offering, so it has no Linked to row and no Offerings (owner, 2026-11-19 16:52 UTC+2: "From the Expenses, remove the offerings section", reversing the plan of 2026-11-18, step 3). Insurance, licences and certificates are cards of Documents & Rights.

| # | Field, left to right | Label shown | Action | Function | Status | What it contains | Why |
|---|---|---|---|---|---|---|---|
| 1 | Number<br>Name<br>Remove × | Number<br>Name<br>× | None (shown)<br>Type<br>Click | Read-only number<br>Text box<br>Button | Automatic / Required / Button | **Number:** The card number<br>**Name:** The name of the card (“Expense name”)<br>**Remove ×:** Removes the card | A card without a name cannot be found or linked |
| 2 | Date | Date | Pick a date | Calendar | Required | Places the cost in a month of the cash flow | Placed after the name |
| 3 | Cost<br>Frequency | Cost<br>Frequency | Type<br>Select | Number box<br>Dropdown | Required / Required | **Cost:** The label carries the organisation's currency<br>**Frequency:** One time; Monthly; Annually; Every two years (Questions 10, decision 2) | The amount and how often it recurs |
| 4 | Responsibility | Responsibility | Select | Dropdown of founders | Required | Shown when there is more than one founder. Hidden when there is one founder | Someone answers for it |
| 5 | Linked registration | Linked registration | Select | Dropdown | Required | The registration and tax numbers and the requirements already recorded on the page. Only one can be chosen | Every expense pays for one registration |
| 6 | Notes<br>Record date and time<br>Add Date | Notes<br>Record date and time<br>Add Date | Type<br>None (shown)<br>Click | Text box, auto-growing, opened by a tick<br>Read-only text<br>Button | Optional / Automatic / Button | **Notes:** A note; nothing is calculated from it<br>**Record date and time:** Each note is stamped with the date and time it was recorded<br>**Add Date:** Adds a date to the note | A dated note |

###### Behind the scenes (not shown on the card)

| Frequency | Behaviour | Cost nature from the opening | Cost nature before the opening |
|---|---|---|---|
| One time | Step | OpEx | Start-up expense |
| Monthly, Annually | Fixed | OpEx | Start-up expense |

**An Offering removed** (owner, 2026-11-19: removing an Offering clears it from every card that points to it) is unticked on every card that stores Offering ids -- Infrastructure & Capability's resources, activities, partners and suppliers, Customer Engagement's channels -- with its share, when the Business System is next saved (`offeringRemoval.ts`, `StorageService.saveInterview`); what is keyed by an Offering (its demand, its relationships, its revenue stream) stays.

<a id="points-to-decide"></a>

### Points to decide

- None open.
