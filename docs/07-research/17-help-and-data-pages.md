# 17. The help page and the data page

Status: **research**, written 2026-12-01. How apps usually present their help and explain how they keep people's data, what TILES and the website already have, and what is left to design and build for the Beta (Research 16, items M10 and M14, batch B1). Asked by the owner on 2026-12-01 (04:00 UTC+2): "Regarding the data etc (M10, M14) - 1. Do online research regarding typical and common practices. 2. Check what we do so far. 3. Check what we need to do, design, build."

Related: Research 16 (the list and the batches), Research 11 (the Terms of Use), Research 8 (the Beta questionnaire), the Privacy Policy and the Terms of Use on northstardust.studio.

## Contents

1. [Common practice](#1-common-practice)
2. [What we have](#2-what-we-have)
3. [What is left: design and build](#3-what-is-left-design-and-build)
4. [Sources](#4-sources)

## 1. Common practice

### 1.1 Help pages

- **An FAQ and a help centre are two things.** An FAQ gives short answers to the commonest questions; a help centre adds guides and troubleshooting. A small app starts with the FAQ [1][2].
- **Grouped by what the person wants to do**, in their words, not by the app's internal parts: getting started, your data, your documents, installing, the Beta [1][3].
- **Questions taken from real questions** people ask, and refreshed as features and policies change [1][2].
- **Short answers**, one idea each, with a link to the fuller page where there is one; headings in order, plain words, descriptive link text [2][4].
- **A way to reach a person** at the end, for anything the page does not answer [2].
- **Search** helps once there are many questions; a short page can do without it [2].

### 1.2 Data pages

- **Layered:** a short summary of the key points first (who we are, what we keep, why, for how long, your rights), with the full Privacy Policy one link away [5][6].
- **In the same place the data is collected:** for an app, inside the app as well as on the website; "just-in-time" notes at the moment data is asked for [5][6].
- **Plain language** the intended reader understands, and tested with real readers [5][7].
- **Not a link at the bottom only:** the information is brought to the person where it matters [8].

## 2. What we have

| Need | In TILES | On the website |
|---|---|---|
| Help with a question | An "i" beside every title, question and tile, from listed sources; a Glossary; the Handbook (App Guide, Specs & Limitations, Future Features) | None |
| Getting started | The App Guide in the Handbook | None |
| Where the answers are kept | App Guide ("Your answers stay in this browser on this device") and Specs & Limitations ("Where your answers are kept") | Privacy Policy, "The Tiles app" |
| Keeping a copy, moving to another device | App Guide (Export, Import) | Privacy Policy |
| Deleting the data | The x on an Organisation, after a confirmation | Privacy Policy ("To delete your data") |
| What the Beta questionnaire sends | Its first question (consent) | Privacy Policy, "The Beta questionnaire" |
| What the usage counts send | The welcome's line, or the Yes or No on an Irish or EU time zone; the switch in Settings > Usage counts (Research 28) | Privacy Policy, "Usage counts" (written before the counts are turned on) |
| Agreeing to the Terms | The one-time message, with Terms and Privacy links; the copyright line under the Organisations | Terms of Use |
| Contact | The email in the Terms and the Privacy Policy | The Contact form on the home page |

**What this shows:** the app's help on each question is strong and placed where it is needed (the "i", which is "pull" help). The answers about data are complete, but they sit in long pages (the Privacy Policy is about 2,000 words) and in the Handbook's lists; there is no short summary, and no single page for the common questions.

## 3. What is left: design and build

### 3.1 The data page (M10)

- **Where:** a page on the website, `northstardust.studio/tiles-data` (name **[D]**), linked from the Publishing card, the Privacy Policy's Tiles section and the app's copyright line.
- **What it says**, as the layered summary of the Privacy Policy, in six short answers:
  1. Your plan stays on your device. We cannot see it.
  2. No account, no cookies, no tracking.
  3. The one thing sent: the Beta questionnaire, when you press Send, with your consent; kept 12 months after the Beta.
  4. Keep a copy with Export; your browser can clear its storage.
  5. Delete your data: remove an Organisation, or clear the site's data.
  6. Your rights, and how to reach us; the full Privacy Policy.
- **In the app (just-in-time):** the Beta questionnaire's first question links to the data page; the Organisations screen already asks the founder to Export each Organisation when the browser refuses to keep the data safe (Guide 2, section 5, item 2).
- **Design:** the website's legal page style (privacy.html), one column, the six answers as short headed paragraphs.
- **Effort:** half a day (writing, building, the owner's approval, publishing).

### 3.2 The help page (M14)

- **Where:** a page on the website, `northstardust.studio/tiles-help` (name **[D]**), linked from the Publishing card and from the Handbook's App Guide.
- **Groups and questions** (first set, from the Terms, the Privacy Policy, the App Guide, the Specs and the questions founders ask; refreshed from the Beta questionnaire's answers):
  - **Getting started:** What is TILES for? Where do I start? What are the example businesses? Do I need an account?
  - **Your answers and your data:** Where are my answers kept? What happens if I clear my browser? How do I keep a copy or move to another device? How do I delete everything? (each links to the data page)
  - **Your documents:** Which documents does TILES write? How do I download them? Why does it ask for a questionnaire first? (Beta)
  - **Installing and using offline:** How do I install TILES on my phone or computer? Does it work offline? How do I get the newest version (the Reload message)?
  - **Countries and languages:** Which countries are covered in full? Can I use it elsewhere?
  - **The Beta:** Is it free? What is the questionnaire? How do I send an idea or a problem?
  - **Still need help?** The contact email.
- **Design:** the same legal page style, the groups as headings, each question a heading with a two- or three-sentence answer; no search while the list is short.
- **Effort:** half a day for the first set; then a few minutes per new question.

### 3.3 Decisions for the owner

- **[D]** The two page addresses and titles.
- **[D]** Whether the help page also lives in the app, as a fourth tab of the Handbook ("Questions"), or only on the website. Recommendation: both, written once in the app's Handbook data and published on the website, so one text has one owner.

## 4. Sources

1. Zendesk, "Creating an FAQ page": https://www.zendesk.com/blog/customer-service/satisfaction/creating-an-faq-page/
2. Pylon, "Best FAQ pages": https://usepylon.com/blog/best-faq-pages
3. Featurebase, "FAQ templates": https://www.featurebase.app/blog/faq-templates
4. Helpjuice, "How to write an FAQ page": https://helpjuice.com/blog/write-faq-page
5. Information Commissioner's Office, "What methods can we use to provide privacy information?": https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/the-right-to-be-informed/what-methods-can-we-use-to-provide-privacy-information/
6. Information Commissioner's Office, "How should we draft our privacy information?": https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/the-right-to-be-informed/how-should-we-draft-our-privacy-information/
7. Information Commissioner's Office, "What common issues might come up in practice?": https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/the-right-to-be-informed/what-common-issues-might-come-up-in-practice/
8. CMS, "New ICO privacy notices, transparency and control code" (law-firm summary): https://cms.law/en/bel/legal-updates/New-ICO-privacy-notices-transparency-and-control-code-is-it-time-to-give-your-privacy-notices-a-fitness-test

Sources 1 to 4 are vendors' guides (help-desk software); they agree with each other and are used for common practice only. Sources 5 to 7 are the UK regulator's own guidance.
