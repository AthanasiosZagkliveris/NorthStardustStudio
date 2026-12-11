// THE ORGANISATION'S OWN MARK IN THE HEADER (owner, 2026-11-24 03:14 UTC+2: "If the user has added his logo icon (square) in the brand system, it can be placed as
// an indicator at the other side of the header, where is the workbook, and move the buttons accordingly"): the Brand System's icon (the logo where no icon is
// given), at the header's right end, shown only where its picture is square and only on a phone in landscape (app-header.css). Loaded after the page is drawn
// (AppHeader's lazy import): it reads the Brand System's saved answers.
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { systems } from "../../data/systems";
import { StorageService } from "../../services/StorageService";
import { AnswerType } from "../../framework/enums/AnswerType";
import { asBrandInventoryValue, asBrandStyleValue, brandMarkFile } from "../../framework/engine/answers/AnswerBrand";

const BRAND = systems.find(system => system.id === "brand");

// (Whether each picture is square, kept once measured (owner, 2026-12-03 02:53 UTC+2, the flicker on opening a System): the header drawn again on the next page
// shows the mark at once, where it stood, and never pushes the buttons beside it a moment later.)
const squareness = new Map<string, boolean>();

/** The Brand System's icon, else its logo, as a picture's address; null where neither is given. */
function brandMarkOf(organizationId: string): string | null {
    if (!BRAND) {
        return null;
    }
    const session = StorageService.loadInterview(organizationId, BRAND.number);
    const section = session?.getFramework().sections.find(candidate => candidate.answer?.type === AnswerType.BrandStyle);
    const value = section && session ? session.getResponse(section.number) : undefined;
    const inventory = asBrandInventoryValue(asBrandStyleValue(value).inventory);
    return (brandMarkFile(inventory.icon) ?? brandMarkFile(inventory.logo))?.dataUrl ?? null;
}

export default function BrandMark({ organizationId, organizationName, lead = false }: { organizationId: string; organizationName: string; /** In front of the Organisation's name, where the name is shown (owner, 2026-11-27); else at the header's right end. */ lead?: boolean }) {

    const src = useMemo(() => brandMarkOf(organizationId), [organizationId]);
    // (Square: its sides within a tenth of each other, measured once the picture is loaded.)
    const [square, setSquare] = useState(() => (src ? squareness.get(src) ?? false : false));

    if (!src) {
        return null;
    }

    const picture = (
        <img
            className={lead ? "app-brand-mark app-brand-mark-lead" : "app-brand-mark-picture"}
            src={src}
            alt={lead ? "" : organizationName}
            data-square={lead && square ? "" : undefined}
            onLoad={(event) => {
                const { naturalWidth: width, naturalHeight: height } = event.currentTarget;
                const isSquare = width > 0 && height > 0 && Math.abs(width - height) <= 0.1 * Math.max(width, height);
                squareness.set(src, isSquare);
                setSquare(isSquare);
            }}
        />
    );

    // (In front of the name the mark stands inside the name's link (AppHeader); at the header's right end it is that link itself, to the Foundation's page
    // (owner, 2026-12-11 15:35 UTC+2: "His Logo, the app should direct him to the Foundation (organisation) page"; Interface 1, "The header's two links").)
    if (lead) {
        return picture;
    }

    return (
        <Link to="/assistant" state={{ capability: "foundation" }} className="app-brand-mark app-brand-mark-end" data-square={square ? "" : undefined} title="Open Foundation">
            {picture}
        </Link>
    );

}
