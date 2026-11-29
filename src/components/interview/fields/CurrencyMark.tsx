import { currencyMark } from "../../../framework/engine/financial/Currencies.ts";

/**
 * THE CURRENCY BESIDE AN AMOUNT: the organisation's one currency (the Legal Entity country's; Research 15), shown and never chosen, as its symbol in plain
 * text after the amount box ("£", "€", "CA$"; its code where it has no symbol of its own). The cost row's Price, a Deposit, a card's extras and a money
 * Metric's Unit all show it so. The words after the symbol, where a place has them ("a month"), come as `after`.
 */
export default function CurrencyMark({ code, after = "" }: { code: string; after?: string }) {
    const text = [currencyMark(code), after].filter(Boolean).join(" ");
    return <span className="business-capability-deposit-currency">{text}</span>;
}
