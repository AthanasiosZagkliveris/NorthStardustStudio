# Overview of the app: its guide and its specifications

Status: **reference**, written 2026-11-21. It describes the app as it is and points to the one document that owns each fact. The future features are Guide 3; the to-do list for the Beta and Version 1 is Records 2. Asked by the owner on 2026-11-21 00:56 UTC+2: "create a new document with the app's guide and specs and its future features … Do online research and check what extra features the app needs now, or it could have in the future".

## Contents

1. [What the app is](#1-what-the-app-is)
2. [The guide](#2-the-guide)
3. [The specifications](#3-the-specifications)
4. [How the answers connect](#4-how-the-answers-connect)

## 1. What the app is

North Stardust interviews an early-stage founder -- on their own or in a small team -- and writes their business documents from the answers. Its four Systems, answered in order, and their pages are [App 1, "The Foundation systems"](../01-app/01-contents.md#the-foundation-systems) (the one owner).

The **Workbook** records what the answers work out: the Business Documents (Business Plan, Business Model Canvas, One-Page Summary), the Financial Documents (Financial Forecast, Funding Request, Financial Plan), the Review, the References, the Glossary and the Card Notes. The web and store version is the **Foundation edition**: these four Systems alone, the other capabilities hidden (Records 2, 5.7). The answers stay in the browser on the founder's device; there is no account or server yet. Desktop web, from a window 768px wide; WCAG 2.2 AA; UK English.

## 2. The guide

How a founder uses the app, step by step, is [the user guide](01-user-guide.md) (the one owner): the Organisations screen (section 2), the Systems and their pages (section 3), the header's Menu and Workbook (section 4), the Workbook (section 4.1). This document does not repeat it.

## 3. The specifications

Each page and screen has its specification under `docs/03-specifications/`:

| Part of the app | Specification |
|---|---|
| Identity System | [identity-system](../03-specifications/01-identity-system/01-definition.md) |
| Brand System | [brand-system](../03-specifications/02-brand-system/01-brand.md) |
| Business System | [business-system](../03-specifications/03-business-system/README.md): page 1, Foundation & Engagement; page 2, Infrastructure & Capability; page 3, Financials (its tiles: Questions 20, section 14) |
| Strategy System | [strategy-system](../03-specifications/04-strategy-system/01-situation-and-direction.md) |
| The Workbook | [workbook](../03-specifications/06-workbook/README.md), a file for each section |
| Settings, Appearance (the reading modes), Focus | [settings](../03-specifications/07-settings/README.md), [Settings](../03-specifications/07-settings/README.md#the-settings-screen) |
| The Inventory | [inventory](../03-specifications/05-inventory/README.md) |

The questions are in `docs/05-questions/` (their register: Questions 6); the layout is the rulebook's (`docs/08-design/02-layout-rules.md`).

## 4. How the answers connect

The app fills, starts, offers or works out about 120 answers from earlier ones (drafts, starts, option lists, cards it makes, figures it computes): the list, with each one's source and code, is [Questions 5](../05-questions/05-auto-filled-answers.md). What waits for another answer (a city for its country) is listed in [AI 6, Chained answers](../11-ai/06-framework-conventions-and-patterns.md#chained-answers).
