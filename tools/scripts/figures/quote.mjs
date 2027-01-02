/**
 * THE SENTENCE A FIGURE IS TAKEN FROM (Research 25 s5.8; the refresh proposal R2 and R3): the lines of an official page's text that show the value the
 * register holds, word for word. Each number of the value is looked for in the forms a page writes it ("12,000", "£5 million", "1½", "31 December 2027");
 * a line that also names the row's place (a state, a province) is taken first. Null where any number is missing: the page no longer shows what the register
 * holds, so a person reads it.
 */

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const FRACTIONS = { 0.5: "½", 0.25: "¼", 0.75: "¾" };

/** The forms a page may write a number in. */
export function formsOf(number) {
    const forms = new Set();
    // (The number as held first: three decimals stay three, as Quebec's 9.975%.)
    const fixed = String(number);
    forms.add(fixed);
    if (!Number.isInteger(number) && Number(number.toFixed(2)) === Number(number.toFixed(1))) {
        forms.add(number.toFixed(2));
    }
    if (Number.isInteger(number) && number < 1000) {
        forms.add(number.toFixed(2));
    }
    if (Number.isInteger(number) && number >= 1000) {
        forms.add(number.toLocaleString("en-GB"));
        forms.add(number.toLocaleString("en-GB").replace(/,/g, " "));
        if (number % 1_000_000 === 0) forms.add(number / 1_000_000 + " million");
        if (number % 1000 === 0 && number < 1_000_000) forms.add(number / 1000 + "k");
    }
    if (!Number.isInteger(number) && number >= 1000) {
        forms.add(number.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
    }
    const whole = Math.trunc(number);
    const part = Number((number - whole).toFixed(2));
    if (FRACTIONS[part]) {
        forms.add((whole || "") + FRACTIONS[part]);
        if (part === 0.5 && whole === 1) ["time and a half", "time and one-half", "one and one-half"].forEach(form => forms.add(form));
    }
    // (A statute writes a fee in words, "one hundred ten dollars": the words with "dollars" after them, so "ten" is never found inside another word.)
    if (Number.isInteger(number) && number > 0 && number < 1000) {
        forms.add(wordsOf(number) + " dollars");
    }
    return [...forms];
}

const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

/** A whole number under 1,000 in words, as US statutes write it: "one hundred ten", "twenty-five". */
export function wordsOf(number) {
    const hundreds = Math.floor(number / 100);
    const rest = number % 100;
    const small = rest <= 20 ? (rest ? WORDS[rest] : "") : TENS[Math.floor(rest / 10)] + (rest % 10 ? "-" + WORDS[rest % 10] : "");
    return [hundreds ? WORDS[hundreds] + " hundred" : "", small].filter(Boolean).join(" ");
}

/** The forms a page may write a day (YYYY-MM-DD) in. */
function dayForms(day) {
    const [year, month, date] = day.split("-").map(Number);
    return [date + " " + MONTHS[month - 1] + " " + year, MONTHS[month - 1] + " " + date + ", " + year];
}

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
/** The unit a number is written with, from its key ("payMonths", "fileDays") or the row's unit ("grams", "%"); "" where it stands alone. */
function unitOf(key, unit) {
    if (/^(day|dueDay|onlineDay)$/.test(key)) return "day of month";
    if (/months?$/i.test(key)) return "month";
    if (/days?$/i.test(key)) return "day";
    if (/weeks?$/i.test(key)) return "week";
    if (/hours?$/i.test(key)) return "hour";
    if (/^(grams?|days?|months?|weeks?|hours?)$/.test(unit)) return unit.replace(/s$/, "");
    return unit === "%" ? "%" : "";
}

const ORDINAL_WORDS = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"];

/** A whole number as an ordinal, "23rd", "4th". */
function ordinalOf(number) {
    const tens = number % 100;
    return number + (tens >= 11 && tens <= 13 ? "th" : ["th", "st", "nd", "rd"][number % 10] ?? "th");
}

/** The forms a page may write a day of the year ("MM-DD") in: "15 June", "June 15", "15th June". */
function monthDayForms(monthDay) {
    const [month, date] = monthDay.split("-").map(Number);
    return [date + " " + MONTHS[month - 1], MONTHS[month - 1] + " " + date, ordinalOf(date) + " " + MONTHS[month - 1], MONTHS[month - 1] + " " + ordinalOf(date)];
}

/** A number's forms with its unit ("14 days", "one day", "23%"): a small number alone says too little to be found. A month or a day of the month is also
 *  looked for as an ordinal, as a deadline is written ("the 23rd", "the 4th month", "the ninth month"). */
function withUnit(number, unit) {
    const forms = formsOf(number);
    if (!unit) return forms;
    if (Number.isInteger(number) && number > 0 && (unit === "month" || unit === "day of month")) {
        const ordinals = [ordinalOf(number), ...(ORDINAL_WORDS[number] ? [ORDINAL_WORDS[number]] : [])];
        const counted = unit === "month" ? withUnit(number, "months") : [];
        return unit === "month" ? [...counted, ...ordinals.map(form => form + " month")] : [ordinalOf(number) + " day", ordinalOf(number)];
    }
    if (unit === "months") unit = "month";
    // (A table may give a rate or a number of hours under its heading alone: the bare number is the last form tried.)
    if (unit === "%") return [...forms.flatMap(form => [form + "%", form + " %", form + " per cent"]), ...forms];
    const words = Number.isInteger(number) && number <= 20 ? [...forms, WORDS[number]] : forms;
    const withIt = words.flatMap(form => [form + " " + unit + (number === 1 ? "" : "s"), form + "-" + unit, form + " " + unit]);
    return unit === "hour" ? [...withIt, ...forms] : withIt;
}

/** Every number (or day) of a value, with its part's name and the forms it is written in; zero and empty parts carry nothing to look for. */
export function needlesOf(value, unit = "", key = "") {
    if (typeof value === "number") {
        return value === 0 ? [] : [{ key, forms: withUnit(value, unitOf(key, unit)) }];
    }
    if (typeof value === "string") {
        if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            return [{ key, forms: dayForms(value) }];
        }
        if (/^\d{2}-\d{2}$/.test(value)) {
            return [{ key, forms: monthDayForms(value) }];
        }
        // (An edition's name, "UK SIC 2007", "NAICS Canada 2022 v1.0": its acronym and year on one line, in any order; the name as a whole before them.)
        const tokens = value.match(/\b[A-Z]{3,}\b|\b\d{4}\b/g) ?? [];
        return [{ key, forms: [value], tokens: tokens.length >= 2 ? tokens : null }];
    }
    if (value && typeof value === "object") {
        return Object.entries(value).flatMap(([name, part]) => needlesOf(part, unit, name));
    }
    return [];
}

const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Whether a line holds one of the forms as a number of its own (12 is not found inside 2012 or 12.71). */
function holds(line, forms) {
    return forms.some(form => /^\d/.test(form) || /\d$/.test(form)
        ? new RegExp("(?<![\\d.,])" + escape(form) + "(?![\\d]|[.,]\\d)", "i").test(line)
        : / dollars$/.test(form)
            // (A fee in words stands whole: "fifty dollars" is not found inside "one hundred fifty dollars".)
            ? new RegExp("(?<![a-z-]|hundred |thousand )" + escape(form), "i").test(line)
            : line.toLowerCase().includes(form.toLowerCase()));
}

/** How many lines after a place's name its figures are looked for (a state's heading, then its rates). */
const SECTION = 15;

/**
 * The lines that show a value: for each of its numbers, the first line holding it, each line once, in page order. On a page that lists many places (`near`,
 * a state's name), only the lines from the place's name to SECTION lines after it. Null where a number is on no line, or the value has no number to look for.
 */
export function quoteOf(text, value, near = "", unit = "") {
    const lines = text.split("\n");
    const needles = needlesOf(value, unit);
    if (needles.length === 0) {
        return null;
    }
    let allowed = lines.map(() => true);
    if (near) {
        const named = new RegExp("\\b" + escape(near) + "\\b", "i");
        allowed = lines.map(() => false);
        lines.forEach((line, index) => {
            if (named.test(line)) {
                for (let next = index; next <= index + SECTION && next < lines.length; next++) allowed[next] = true;
            }
        });
    }
    const chosen = new Set();
    for (const { key, forms, tokens } of needles) {
        // (Each form in its order, the fullest first: "14 days" before "14 day"; a line that also names the part, "silver 7.78 grams", before any other.)
        const named = /^[a-z]{3,}$/i.test(key) ? new RegExp("\\b" + escape(key) + "\\b", "i") : null;
        let found = -1;
        if (tokens) {
            found = lines.findIndex((line, index) => allowed[index] && (line.includes(forms[0]) || tokens.every(token => new RegExp("\\b" + token + "\\b").test(line))));
        }
        for (const form of found >= 0 ? [] : forms) {
            found = named ? lines.findIndex((line, index) => allowed[index] && named.test(line) && holds(line, [form])) : -1;
            if (found < 0) found = lines.findIndex((line, index) => allowed[index] && holds(line, [form]));
            if (found >= 0) break;
        }
        if (found < 0) {
            return null;
        }
        chosen.add(found);
    }
    return [...chosen].sort((a, b) => a - b).map(index => lines[index].slice(0, 300)).join(" … ");
}

/** A line's numbers as written ("$15.00", "12,000", "7.78"), in order, as numbers. */
function numbersIn(line) {
    return [...line.matchAll(/(?<![\d.,])\d{1,3}(?:,\d{3})+(?:\.\d+)?|(?<![\d.,])\d+(?:\.\d+)?/g)].map(match => Number(match[0].replace(/,/g, "")));
}

/** A line with its numbers taken out: what stays the same when only a figure changes. */
const shapeOf = line => line.replace(/(?<![\d.,])\d{1,3}(?:,\d{3})+(?:\.\d+)?|(?<![\d.,])\d+(?:\.\d+)?/g, "#").replace(/\s+/g, " ").trim().toLowerCase();

/**
 * What a page seems to say now, where it no longer shows the value held: for each line of the last quote, the line of the page with the same words around
 * other numbers ("Basic Minimum Rate (per hour): $14.00" now "... $15.00"), and the numbers that changed. Null where no line keeps its words: the page was
 * rewritten, and a person reads it. Only ever a proposal: a changed figure waits for a person (the refresh proposal R6).
 */
export function changeOf(text, lastQuote, near = "") {
    if (!lastQuote) {
        return null;
    }
    const lines = text.split("\n");
    let allowed = lines.map(() => !near);
    if (near) {
        const named = new RegExp("\\b" + escape(near) + "\\b", "i");
        lines.forEach((line, index) => {
            if (named.test(line)) for (let next = index; next <= index + SECTION && next < lines.length; next++) allowed[next] = true;
        });
    }
    const changes = [];
    const now = [];
    for (const old of lastQuote.split(" … ")) {
        const shape = shapeOf(old);
        const index = lines.findIndex((line, at) => allowed[at] && shapeOf(line.slice(0, 300)) === shape);
        if (index < 0) {
            return null;
        }
        const was = numbersIn(old);
        const is = numbersIn(lines[index]);
        was.forEach((number, at) => { if (is[at] !== number) changes.push({ was: number, is: is[at] }); });
        now.push(lines[index].slice(0, 300));
    }
    return changes.length ? { quote: now.join(" … "), changes } : null;
}

/** Every number a row holds, in any of its dated values: a page's line with only these is no news. */
export function numbersHeld(values) {
    const out = new Set();
    const walk = value => {
        if (typeof value === "number") out.add(value);
        else if (value && typeof value === "object") Object.values(value).forEach(walk);
    };
    values.forEach(entry => walk(entry.value));
    return out;
}

/**
 * A NEXT VALUE ANNOUNCED ON THE PAGE (owner, 2026-12-27: "if we know when they are going to change ... the best is to check it on that date"): where a page
 * still shows the value held, a line of the same words as a line of its quote, naming this year or a later one, with a number the row holds in none of its
 * values ("From 1 April 2026: £12.71" beside "From 1 April 2027: £13.21"). Null where there is none, so a row read with its next value already held, or a
 * page that lists only past years, says nothing. Only ever a proposal, for a person to add the dated value.
 */
export function announcedOf(text, quote, held, today, near = "") {
    if (!quote) {
        return null;
    }
    const year = Number(today.slice(0, 4));
    const lines = text.split("\n");
    let allowed = lines.map(() => !near);
    if (near) {
        const named = new RegExp("\\b" + escape(near) + "\\b", "i");
        lines.forEach((line, index) => {
            if (named.test(line)) for (let next = index; next <= index + SECTION && next < lines.length; next++) allowed[next] = true;
        });
    }
    const quoted = new Set(quote.split(" … "));
    for (const old of quoted) {
        const shape = shapeOf(old);
        for (const [index, line] of lines.entries()) {
            const cut = line.slice(0, 300);
            if (!allowed[index] || quoted.has(cut) || shapeOf(cut) !== shape) continue;
            const numbers = numbersIn(cut);
            const years = numbers.filter(number => Number.isInteger(number) && number >= 2000 && number <= 2100);
            if (!years.some(found => found >= year)) continue;
            const news = numbers.filter(number => !years.includes(number) && !held.has(number) && !(number >= 1 && number <= 31 && Number.isInteger(number)));
            if (news.length) {
                return { quote: cut, numbers: news };
            }
        }
    }
    return null;
}
