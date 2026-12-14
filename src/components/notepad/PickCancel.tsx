import AddButton from "../controls/AddButton.tsx";

/**
 * A PICKING BANNER'S CANCEL on a touch screen, where there is no Escape
 * (Interface 9 s6): the undo toast's action button (Undo), the app's one
 * action in a floating line, after the banner's words. Shared by the
 * Notes' field picker and the channel actions' picker.
 */
export default function PickCancel({ onCancel }: { onCancel: () => void }) {
    return (
        <AddButton look="undo-toast-button" onClick={onCancel}>
            Cancel
        </AddButton>
    );
}
