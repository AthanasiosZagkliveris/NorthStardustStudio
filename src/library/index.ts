import type { AssetContract } from "./contract.ts";
import { labelArrow } from "./assets/labelArrow.ts";
import { plusBox } from "./assets/plusBox.ts";
import { eyeToggle } from "./assets/eyeToggle.ts";
import { infoNote } from "./assets/infoNote.ts";
import { removeX } from "./assets/removeX.ts";
import { cellRemoveX } from "./assets/cellRemoveX.ts";
import { rails } from "./assets/rails.ts";
import { backButton } from "./assets/backButton.ts";
import { foldArrow } from "./assets/foldArrow.ts";
import { dropdown } from "./assets/dropdown.ts";
import { floatingCard } from "./assets/floatingCard.ts";
import { ratingScale } from "./assets/ratingScale.ts";
import { calendarMonth } from "./assets/calendarMonth.ts";
import { calendarDayList } from "./assets/calendarDayList.ts";
import { calendarEntry } from "./assets/calendarEntry.ts";
import { tickCell } from "./assets/tickCell.ts";
import { cardFrame } from "./assets/cardFrame.ts";

/** Every asset of the library that has a contract. */
export const assets: readonly AssetContract[] = [labelArrow, plusBox, infoNote, removeX, cellRemoveX, rails, backButton, foldArrow, dropdown, floatingCard, ratingScale, calendarMonth, calendarDayList, calendarEntry, cardFrame, tickCell, eyeToggle];
