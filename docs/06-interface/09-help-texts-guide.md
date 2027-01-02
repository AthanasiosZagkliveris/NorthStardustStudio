# 9. The help texts: what an "i" says, by place and by field

Status: **specification**, decided 2026-11-01, built in part, written 2026-11-01. This document owns what an "i" says; Questions 2, 4.1 owns how a question is worded. What the help texts of the app are (Interface 8 counts them), what is written about them (little), and the structure for the "i" of each kind of place and field, with the standard phrases, the size budget and a way to check them. **Built:** the 160-character budget and the warnings in Interface 8 (`tools/scripts/catalogue/help-texts-doc.mjs`); the rest applies when a field is next changed.

Related: Interface 8 (the generated list of every help text, from the running app), Questions 2 (section 4, the plain wording, and 4.1, the rules for writing questions), Questions 7, 8 and 12 (what the "i" of the Segment, the Organisation and Positioning say today), Design 4 (the `InfoNote` component), `docs/08-design/02-layout-rules.md` (how the "i" looks and where it opens), `docs/03-specifications/03-business-system/01-foundation.md` (the owner's texts, which stay).

## 1. What is written today

**There is no document on what an "i" should say.** What exists:

- Questions 2, section 4: no jargon, speak to "you" and say "they" for the customer, one idea per question; it said then that every question has a one-line help under the "i" and a connection that rests on evidence adds one evidence line, and it now points here for what an "i" says. Section 4.1 holds rules for writing the questions themselves.
- The layout rules say how the "i" looks (the ring and the letter in the card's tint), where it stands (glued to the last word of its label, 6px after it) and where its panel opens (portaled to the dialog's overlay, so nothing clips it). They say nothing of its content.
- The specifications hold the owner's texts (the column instructions, the prompts of a Description's boxes), with the rule *"must be used exactly as provided"*.
- Interface 8 lists what the app draws, and counts it. It does not judge it.

So the content of an "i" has been decided field by field, by whoever wrote the field.

## 2. What the help texts are (Interface 8, the Quillfield example, 1920px; the numbers are those of Interface 8 when this was written, 159 texts)

| | |
|---|---|
| Help texts | 159 (66 in tile dialogs, 46 on floating cards, 47 on pages) |
| Median length | 173 characters; 3 points; the 90th percentile is 747 characters and 7 points |
| Over 500 characters | 31 (the longest: Typography 1,740 characters and 15 points; Colours 1,571 and 22; Social Media 1,487 and 13) |
| Over 8 points | 14 |
| One point only | 49 |
| Begin with a question | 47 (the owner's prompts: "What do they sell or provide?") |
| Carry a source line ("Based on", "Source") | 20 |
| Identical text under different labels | 10 (the same line repeated for each of several fields) |

By place, the median is 245 characters in a tile dialog, 74 on a floating card (mostly one sentence) and 180 on a page.

**Five kinds of text are mixed together:**

1. **A prompt**: the question the field asks, in the owner's words ("Where do they live, work or operate?").
2. **An instruction**: what to do ("Divide your Target Audience into segments…").
3. **A definition of the options**, as one long paragraph or a run of "Option: meaning" lines.
4. **Guidance with a reason**: why the field is asked and what it changes.
5. **A source line**: where the idea comes from.

**What goes wrong:**

- A text that holds all five is 1,500 characters long and cannot be scanned; one that holds only a prompt says nothing the label did not.
- Option meanings sit inside one point, so the reader cannot find the option they are on.
- The same opening is worded in several ways ("Choose one", "One answer", "Pick the one that fits").
- Internal words leak: stage names, "locked", "frozen", "tile".
- A text goes stale when the field changes (the Demographics prompt still asked for an "age range" and an "income range" after the box asked an age group and a household income).
- Repeated lines say the same thing under several labels, so nothing says what is special about each.

## 3. The proposal

### 3.1 Principles

1. **An "i" answers one question: "what do I do here?"** It is read by someone about to answer, once, in a few seconds.
2. **It says what is true now.** No feature that is not built, no "will". What a later part will do with the answer is not help for answering; it goes in the design documents (the *Connections* of Questions 7, 8, 12 and 13), with one exception: one short line that says *what the answer changes now*, where it changes something the user can see.
3. **It never repeats its label or its options.** If the label says "How comfortable are they with online tools?", the "i" does not say "Choose how comfortable they are".
4. **Details go in the "i", not in the label or the option.** An option says its few words; what is added in brackets, after a colon or as an example stands in the question's "i", under the option's name (rule of 2026-11-01, Questions 12).
5. **The owner's texts stay, and come first.** A prompt or an instruction written by the owner is the first point, word for word; anything added is a separate point after it.
6. **One idea per point; a point is a sentence or two.**
7. **Affirmative, natural voice**: an "i" says what something is and does (rule owned by `standard.md`, section 3).

### 3.2 The structure of the "i" of a field or question

In the order of section 8 (owner, 2026-12-15, which replaces the order written here on 2026-11-01); a point that has nothing to say is left out.

| # | Group (section 8) | What it holds | Example |
|---|---|---|---|
| 1 | **Helpful app information** | What the question is for, in the user's words (or the owner's prompt); the option notes, one line per option that needs one, "Option: meaning", at most six | "How steady their pay is." / "Direct Buyers: purchasing exclusively for their own personal use." |
| 2 | **From previous parts** | What the place shows or uses that was answered before it | "The age groups offered follow the life stage chosen in Positioning." |
| 3 | **From following parts** | One line on what the answer starts or changes further on, where the user can see it | "Your choice starts the ratings on Body Language." |
| 4 | **Instructions** | The rule of the control and what to do when it does not fit; what 1 and 5 mean on a rating. A rating's points in between are written "Rated 1, ... Rated 3, ... Rated 5, ...", never "1:" or "1 is", which read as the steps of a list (owner, 2026-12-23 00:19 UTC+2), and with no semicolon (`standard.md`, section 3, 2026-12-27); a number before a colon is never drawn bold as a name (`InfoNote`) | "Choose up to three." / "1 = Weak, 5 = Strong." / "Rated 1, countryside or remote places. Rated 3, the suburbs and towns around a city. Rated 5, a city centre." |
| 5 | **References** | Last, only where the idea or a figure rests on evidence: its Harvard in-text citation | "Based on: the buying-centre roles (Webster and Wind, 1972)." |

### 3.3 The "i" of each kind of place

| Place | What its "i" holds | Size budget |
|---|---|---|
| **A question or field label** (a radio, ticks, a number, a date, a picker) | the structure above | 3 points and the option notes; **a point of at most 160 characters** (owner, 2026-11-01) |
| **A group of questions** (the box of a Description, a section of a tile: Demographics, Buying Behaviour) | the owner's prompt first; then what the group asks **of whom**, and what its questions follow (the answers they follow, the stage) | 3 points, each at most 160 characters |
| **A tile or a card title** (Segment Description, Early Positioning, an Offering) | what the tile or card itself is for: the owner's instructions about it first; then, in one point, how the questions inside it come and go. An instruction for a field of its cards stands in that field's "i" (s3.7) | the instructions plus 1 point |
| **A column or page instruction** | the owner's text, as it is | as written |
| **An option** | none: its meaning is a line in its question's "i" | none |
| **A list the user builds** (the Needs, a list of channels) | what one line is ("a need is a precise statement"), one example, how many | 2 points |
| **A table's column or row title** | what the column holds, and its unit | 1 point |

Anything over the budget is split: the first part stays in the "i", the rest moves to the documents or becomes a second, nested group "i".

### 3.4 Standard phrases

The same situation is worded the same way everywhere.

| Situation | Phrase |
|---|---|
| One choice | "Choose one." (left out where the control is a radio and nothing else needs saying) |
| Several, with a limit | "Choose up to three." |
| Several, no limit | "Select all that apply." |
| Optional | "Optional." |
| It does not fit one group | "If it is more than one, make another Segment." |
| An option's meaning | "Option name: what it means." (one line) |
| The answer changes what is offered | "The … offered follow …" |
| An answer is removed with another | "A question that no longer applies is not asked, and its answer is removed." |
| An approximate figure | "The ages are approximate (~)." |
| A source | "Based on: …" |
| The owner's text with an addition | the owner's text; the addition in a separate point |

Words to avoid in an "i": *tile, card, locked, frozen, driver, check, Segment frame* (say what the user sees), stage names without saying what they mean once on the page that sets them (the Opening Date's "i"), and any word of a feature that is not built.

### 3.5 Worked examples

**Before** (Demographics, the owner's prompt, as it stood): *"What are their age range, education level, and income range?"*; nothing else.
**After:** *"What are their age group, education, work situation, household income and gender mix?"* then *"Asked when the customers are people. The age groups offered follow the life stage chosen in Positioning, and minors are asked only the questions that fit them."* then *"Choosing an age group starts the work situation with the one that goes with it, which you can change."* Three points, the first the prompt, none repeating a label.

**Before** (a long definition, 1,700 characters in one block): the Typography text.
**After:** the first sentence (what the Text Hierarchy is for) and how to fill it, three points; each level's meaning becomes one line "Level: meaning"; the rest moves to the documents.

**Option notes.** A radio "Mostly men / Leans men / Balanced mix…" keeps its words; the shares (80%+, 60 to 80%, 40 to 60%) are lines "Leans men: 60 to 80%." in the question's "i".

### 3.6 How to keep them right

1. **When a field changes, its "i" changes in the same commit.** A pull request that changes a label, an option or a condition lists the "i" it touched (add to `docs/11-ai/02-review.md`, section 13).
2. **The walk of Interface 8 is the check.** It already measures each text. Flag, in the generated list: a text over its budget, a text with more points than its place allows, two labels with identical text, a text with a word of the avoid list. The list of warnings is in Interface 8.
3. **A stale prompt is a defect.** The owner's texts are changed only with the owner; the review lists the ones that no longer match what is asked.

### 3.7 Each "i" once, on the part it explains (owner, 2026-12-16)

The owner's words: *"No need to repeat the same information. Check where is the best place for each information."*

1. **One place per piece of information.** A point stands in the "i" of the part it explains, and only there: a dialog's, a view's, a field's. A layer opened from it (a category of the dialog, a card floating over it) does not repeat it; the "i" one step back on the same screen already says it.
2. **A view inside a dialog** (Activities / Sales & Customer) carries an "i" after its name only when it has one of its own; one with none shows no "i" (`HeadingWords` in `DialogLevels.tsx`).
3. **A card floating over its own open dialog** carries its box name without the dialog's "i"; opened where that dialog is closed (from a page tile's line, a link), the name keeps it (`SectionTiles.tsx`, `noteOf`).
4. **The "i" answers for the part it stands on** (owner, 2026-12-16 08:34 UTC+2: *"Regarding the help text in the i, should reflect / answers to that specific part that is placed. No point to give specific instruction on a master tile that is for a fields of a floated card!"*): a page's, a Master Tile's or a dialog's "i" says what that page, tile or dialog is for; an instruction for a field of its cards stands in that field's "i", and is left out where the field's own "i" or its label already says it. Moved on 2026-12-16: an activity's costs to its Resources; the Funding tile's certainty, timing and obligations to the card's Status, When It Arrives and Loan Terms or Equity (the money-that-has-arrived line to Status); the Revenue Streams' figures to their fields (what each rests on to Assumptions); the Channels & Journey's stages and actions to Journey Stage and Actions; the Customer's Relationship's why, when, how and what for to Purpose, Journey, Approach and Goals; the Value Proposition's problem and difference to its text's "i"; the Segment's profile contents to the Profiles. Left out as said by the field: what each resource needs (its Status), an activity's Responsible (its label).
5. **The check**: `src/components/interview/editors/capability/BusinessCapabilityEditor.test.tsx` (a category's row has no "i") and `src/components/interview/editors/capability/BoxesAndCards.test.tsx` (a card over its own dialog has none); the walk of Interface 8 lists any text left under two labels.

## 4. Decided (owner, 2026-11-01), and what was built

1. **The size budget** is a point of **at most 160 characters**, for every place.
2. **When texts are rewritten:** only when their field is next changed, one component at a time; the 31 over-long texts are not rewritten in one pass.
3. **The avoid list** (an industry code, or a jargon acronym, in the text; the internal words) is built as a check on the walk of Interface 8.
4. **The standard phrases** stand as in 3.4: short, active fragments ("Choose the group that pays, even when another group uses it.").
5. **The check lists warnings only; it never fails.** Interface 8 has a *Warnings* section (a point over 160 characters, the same text under several labels, an industry code, a jargon acronym, an internal word), written by `help-texts-doc.mjs`; the docs check does not read it.

Nothing in this document is open except the first rewrite of each text, which waits for its field. How every help text reads (its type, spacing and lists) is section 5.

## 5. How a help text reads: one style for every "i" (owner, 2026-12-03)

The owner asked (2026-12-03): *"Existed arrows that provide information should change to i ... All the help texts from i, should have the same style"*; *"Check the system and Foundation help texts, structure and paragraphs, and give them the proper spacing to keep them readable"*; *"If a text has a list of orders or information, use bullet points ... Consider also accessibility factors, like people with dyslexia or visibility problems"*.

1. **Every help text opens from an "i"** (`InfoNote`), in one panel (`.info-note-panel`): a field's, a chapter title's (3. Infrastructure & Capability), a System's title (what the System does) and a Capability's title (its description). An arrow beside a title opens a **list** only (a Segment's chapter title lists the Segments); one that opened words is an "i" now (layout rules, section 6, "The label arrow").
2. **One type**: the body size, regular weight, upright (no italics: a slanted line is harder to read for a reader with dyslexia), left-aligned and never justified, in the text's secondary ink (10.3:1 on white). **Bold** names a point or a page only, never a whole sentence.
3. **Line spacing 1.5** in every note, and **12px between paragraphs**, half a line more than inside them, so where a paragraph ends is seen (WCAG 2.2, 1.4.8 Visual Presentation: line spacing at least 1.5 and paragraphs at least 1.5 times that apart; 1.4.12 Text Spacing).
4. **A line of 45 to 75 characters**: the standard note is 360px, a written text (a System's or a Capability's) the wide note, 540px, at most the window less 24px (1.4.8 asks 80 at most).
5. **A list is bullets**: a text that lists steps, parts or items draws them as bullets, one item a line, led by the sentence that names them ("It is built from four connected systems:"). Written as "- " lines in the source; the "i" draws them (`InfoNote` `text`).
6. **Short paragraphs**: one idea each, at most about four lines in the note; a long paragraph is split where its idea turns.
7. **What comes first**: a written text opens with its one-line lead (a System's guiding question, a Capability's tagline), then its paragraphs and lists, then its principle, named in bold ("**Core principle:**").
8. **A sum reads in words** (owner, 2026-12-14 13:04-13:06 UTC+2: "Is this the best way to present it for people with dyslexia?"; "Already I have a rule regarding accessibility"): wherever the app works a figure out in front of the founder (a sum, a total, a figure built from others), each step is a line that says in words what it does ("Add debt repayments", "Take away income"), never a bare + or − to decode; a step with nothing in it is left out; there is one result, the last line, and anything more about it is one plain sentence under it ("The income covers it, with £302 to spare."), not a second figure to compare. GOV.UK, [Designing for people with dyscalculia and low numeracy](https://designnotes.blog.gov.uk/2022/11/28/designing-for-people-with-dyscalculia-and-low-numeracy/) (2022). The first: the survival budget's Minimum Pay. The sweep of every sum already in the app is the accessibility check's (2026-12-14).

Sources: W3C, [Understanding SC 1.4.8 Visual Presentation](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation) (Level AAA, applied here as the target) and SC 1.4.12 Text Spacing (Level AA); Dyslexia Scotland, [Dyslexia-friendly typed formats](https://dyslexiascotland.org.uk/dyslexia-friendly-typed-formats) (left-aligned, no italics, short paragraphs, bullets, generous spacing). Found on 2026-12-03 by a search; the pages themselves could not be opened from the build machine, so the figures are those the criteria are known by and are to be read again (Research 1).


## 6. Words that fit the device (owner, 2026-12-13)

The owner's words: "the app guide should fit on the users device. Mentioning shortcut on mobile does not make sense. Check if there are other information, in other parts too, that they should be adjusted on different devices."

Every text that tells the user how to use the app -- the Handbook (App Guide, Specs & Limitations), the first-visit tour, a banner, a holder's words -- is said the way the device in hand works:

1. **A touch screen** (no pointer that hovers, a finger that taps: `(hover: none) and (pointer: coarse)`, `isTouch` / `useTouch` in `src/components/controls/touch.ts`) reads every Click as Tap.
2. **What needs a keyboard or a pointer is left out on a touch screen**: a shortcut (Ctrl+K, ⌘K, Escape, the arrow keys), hovering (a tooltip: a finger shows none, Interface 7). The Handbook's "Keyboard shortcuts" part shows with a mouse or a trackpad only.
3. **Where the place differs**, the text says where it is on that device (Back, the pages' rail).
4. **One part says it**: `src/data/deviceWords.ts` -- a text is a `DeviceText`, one string (Click read as Tap) or `{ pointer, touch }`; a Handbook block or part marked `on: "pointer"` or `on: "touch"` shows on that device only. The first-visit tour's words (Interface 11, section 5) use the same `tapped`.
5. **A way out on a touch screen**: what a pointer device ends with Escape ends with a Cancel on a touch screen. A picking banner (the Notes' field picker, the channel actions' picker) ends in Cancel, the undo toast's action button (`PickCancel.tsx`, as Undo in "Note removed. Undo") that ends the picking and links nothing (owner, 2026-12-14: tasks of the December 13 round left undone).
6. **The check**: `src/data/deviceWords.test.ts` fails when the Handbook shown on a touch screen names a shortcut, a key, hovering, a click, a mouse or a computer.

Places it covers today (2026-12-13): the App Guide (Back, the Capabilities' arrows, the pages' rail, the KPI tooltip, Search's shortcut, the Appearance's Auto, the Keyboard shortcuts part), Specs & Limitations (the two shortcut lines), the Notes panel's "Picking: tap a field or card" and its banner ("Tap a field or card to link it", then Cancel), a brand image's empty holder ("Tap to choose" for "Drag or click") and the action picker's banner ("Tap an action to link it to ...", then Cancel, without "Esc to cancel"). Tooltips need nothing: a finger raises none.

## 7. The warning mark: a red "!" (owner, 2026-12-14)

Owner, 2026-12-14 11:5x UTC+2: "let's create a new control/icon. a red exclamation mark, and by clicking the user could read the warning". A figure that is allowed but needs the founder's attention carries a red "!" in place of the "i": the same control (`InfoNote` with `tone="warning"`), the same size, place and press area, drawn in the danger tokens (`--line-danger`, `--text-danger`; pressed or open, filled with `--bg-danger`). It opens a note like any "i": what the figure is, why it needs attention, the figure it is compared with and its source. It never blocks, and a figure the app holds to a rule (a floor it cannot go under) takes an ordinary "i": nothing is wrong. Its name for assistive technology is the label followed by ": warning". The first use: a Staff card's pay between the lowest legal minimum wage and the adult rate (Questions 20 s19).

## 8. The order of an "i" (owner, 2026-12-15)

The owner's words: *"The i - information should be restructured. It currently contains: Helpful information; Information extracted by the user's options and inputs in previous or following parts; How to use / what to do / instructions; References. Lets place them in a logical and reasonable order. 1. Helpful app information, 2. Helpful information extracted from previous parts, 3. Helpful information extracted from following parts, 4. Instructions, 5. References. If an i have many of this information, it could be divided by hairlines. If there are key points (values, text), it could be used bold style (with the text spacing). References that are related to countries' laws should have those references. References always follow Harvard's style. In the i, they should look like the in-text citations, with an internal link to the related reference on the specific page in the Handbook."*

1. **Five groups, always in this order** (a Watch out, item 8, between the fourth and the fifth): (1) helpful app information (what the place is for, what a word or an option means, a formula), (2) from previous parts (what the place shows or uses that was answered before it, on this page or another, and the links to where that was answered), (3) from following parts (what this answer starts, fills or changes further on), (4) instructions (what to do here: the standard phrases of 3.4, what 1 and 5 mean), (5) references. A group with nothing in it is left out; inside a group the points keep the order they were written in.
2. **A hairline between two groups** (`.info-note-rule`: the divider's 12/1/12, 12px clear, a 1px line in `--line-rule`, 12px clear; Design 2, the dividers), **side to side** across the panel's padding (owner, 2026-12-19: "Divide lines should be side to side"). A note of one group has none.
3. **Key values bold**: an amount of money, a share (%), a figure with its unit (months, hours, KB ...) and words its writer marks `**so**` are drawn bold at the bold tracking of section 5 (700, 5%), the line spacing unchanged. Bold names a point or a value, never a whole sentence (section 5, item 2).
4. **References as Harvard in-text citations**: a reference reads as its in-text citation, "(Moore, 2014)", "(HM Revenue & Customs, 2025)", and that citation is the link that opens the Handbook's References at the full reference (`Citation`, `openWorkbook` with the reference's id). The full Harvard reference is written once, on the References page (Research 1). A "Based on:" line names its works with `{sourceId}` in its words ("Based on: the product mix {marketingManagement}."), each drawn as its citation; every work it cites is in `Sources.ts`, and `src/framework/engine/Sources.test.ts` fails on a "Based on:" line that cites none, except the few works no accepted page was found for (the test's list of uncited works, Records 2 s5.9). A generated document writes the citation without the link (`citedWords`).
5. **A law cites the law of each country**: a point that states what a law asks or a figure the law sets (a threshold, a rate, a minimum, a right) cites that country's law or its official guidance, for each country the place can show (the Legal Entity's country picks the one shown); Research 25 owns the register of these figures. A figure cites its register row's source (the consumption-tax threshold, the least to live on); a statement of law with no figure (who pays tax on the profit, what an employer adds to pay) cites the page `lawReference` holds for the country (`src/framework/engine/legal/LawSources.ts`, checked by `src/framework/engine/legal/LawSources.test.ts`); a country with no page shows no reference and names no law of its own.
6. **One part says it**: `InfoNote` draws every note in this order; `infoGroups.ts` (`groupOf`) reads a point's group from its words by the standard phrases (an instruction starts with the control's verb: Choose, Select, Tick, Type, Add ...; a previous part reads "From your ...", "... chosen in ..."; a following part "starts ...", "then shows ...", "in the Business Plan"), and a point whose words would mislead it names its group (`inGroup(group, text)`); a citation and a "Based on:" line are references; a link to where something is answered is a previous part. Each drawn group carries `data-info-group`, which the walk of Interface 8 reads.
7. **The check**: `src/components/interview/fields/InfoNote.test.tsx` (the order, the hairlines, the bold values, the citation link, the Watch out) and `src/components/interview/fields/infoGroups.test.ts` (each standard phrase in its group).
8. **The tints and the Watch out** (owner, 2026-12-19: "the warning / paying attention parts had a redish effect (background colour), an the instructions a bluish. and the rest a neutral as it is now"; his guide book's Common Mistakes box; proposal doc "The "i": which guide-book parts could fit"). The instructions (group 4) stand on the blue tint (`--bg-primary-tint`), side to side; every other group stays on the panel's neutral ground. A **Watch out** is a common start-up mistake the app cannot see for itself: its own part after the instructions and before the references, on the red tint (`--bg-danger-tint`), side to side, under the label "Watch out" (small capitals, `--font-small`, the bold tracking of section 5, `--text-danger`), then the mistake's lead phrase bold and one sentence ("**Tax counted as income:** the VAT charged on a sale is collected for the government and is not revenue."). At most one in a note; it and the references are kept beyond the three points of section 4. A fact from outside the app in it cites its work in the references. A mistake the app can see is not a Watch out but the red "!" on the figure (section 7). The hairline beside a tinted part touches it, the 12px clear inside the tint; a tinted part first or last in the note runs to the panel's edge and corners. Written as `watchOut(lead, text)` (`infoGroups.ts`); the first two: Journey Stage (Purchase and Delivery as one stage) and Amounts in Settings (tax counted as income, IFRS 15).
9. **A figure the law sets is laid out, never run together** (owner, 2026-12-27: *"The information should be well structured. The app pays attention to accessibility and to people with dyslexia and other reading problems and distruction."*): a minimum wage, a threshold, a fee, the law's week, sick pay, paid leave, maternity pay, any figure from the register (Research 25), is one point drawn in this order: (a) its name bold ("Minimum wage, per hour"); (b) each dated part under its own heading line, the value in force first ("From 1 Apr 2026"; where the source gives no start, a lone value stands under no heading, its check day saying when it was found in force, and beside a next value it reads "In force on 27 Dec 2026"), then the next published one ("From 1 Apr 2027"), or after the last published one "Expected from 1 Apr 2028"; (c) under each heading one value a row, whom it is for first ("21 and over", "Apprentices", "Up to", "Weeks 7 to 39"), the value in a second column so the values line up and are read down, its amounts, shares and figures with units bold (item 3); a single rate beside a special one is named "Standard rate", so every row says whom it is for; (d) what an expected value rests on, the register's note and "Checked 27 Dec 2026." each a line of its own; (e) its Source in the references. Never two dates' values in one sentence, never a semicolon between its parts. Gaps from the note's steps: 4px under a heading, 8px between parts, the rows set in 12px. Written once: the engine gives `{ title, figure: { periods, note, checked } }` (`FigurePoint`, `figurePeriods` in `LegalFigures.ts`; `figuresInForce` for the minimum wage and the other rows), and `InfoNote` draws it (`FigureLayout`: a description list, read out as term and value). The checks: `src/components/interview/fields/InfoNote.test.tsx` (the layout), `src/framework/engine/legal/FiguresInForce.test.ts` (every country's figures by date, no semicolon), `src/framework/engine/legal/workingWeek.test.ts` and `src/framework/engine/financial/parentalLeave.test.ts` (the staff figures). Sources: GOV.UK Service Manual, [Making your service accessible: an introduction](https://www.gov.uk/service-manual/helping-people-to-use-your-service/making-your-service-accessible-an-introduction) and the GOV.UK Design System [Summary list](https://design-system.service.gov.uk/components/summary-list/) (a key and its value on one row); W3C, [Understanding SC 1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships) (a list or a key and value marked up as one); British Dyslexia Association, [Creating dyslexia friendly resources](https://www.bdadyslexia.org.uk/advice/educators/teaching-for-neurodiversity/creating-dyslexia-friendly-resources) (short lines, lists over running text, no dense blocks). Opened on 2026-12-27: the GOV.UK Service Manual page; the others found by a search that day, their pages not reachable from the build machine, to be read again (Research 1).
10. **Forms & guides, official pages offered as help** (owner, 2027-01-01 22:23 UTC+2: *"if there is a link that provides a form for a specific agreement (that people use it commonly), the user app, could find it by the provided link. Just ensure that each document is for the proper country. That links are just for helping the users, not to obligated them"*; the bookkeeping proposal, change 7): a `links` point (`{ title, links: [{ title, source }] }`) in the references group, after the Source, so it shows past the three-point cap. Its title bold ("Forms & guides, use any that help:"), then each page by its own title, one a line in an indented list at the points' 8px step (`.info-note-links-list`), each a link that opens the page in the founder's own browser (`openExternal`). Each page is a Source in Sources.ts, of the Organisation's own country only, and the words offer it: nothing in the app waits for it, ticks it or counts it. A Source point may carry the words it backs (`text`), drawn between its title and its citation ("Source: Keep the records for 6 years from the end of the financial year. (GOV.UK, 2026)"). The check: `src/components/interview/fields/InfoNote.test.tsx`, "draws a source's words before its citation, and the forms & guides as links".
11. **A place named as a link** (the bookkeeping proposal, change 5: "Done in: Bookkeeping" on each return's card): a `place` point (`{ title, text, place }`, `place` a LinkTarget). Its title bold with its colon ("Done in:"), then the place's name as a text link that opens it in the app (`openPlace`: the page, then the card floating), Back returning where it was pressed. Outside the app's router (a page drawn on its own) the name is plain words. It names a card where the work the note speaks of is done, by the card's own name. The check: `src/components/interview/fields/InfoNote.test.tsx`, "draws a place by its name as a link that opens it".

