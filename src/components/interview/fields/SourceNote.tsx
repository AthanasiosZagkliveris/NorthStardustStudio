import type { ReactNode } from "react";

/**
 * THE SOURCE NOTE: one line under a figure or a choice that says where it comes from or what it allows ("Per project, as your Offerings are sold.", "The founders'
 * delivery hours allow about ..."): the body size in the muted ink, no tint (demand.css). One part for every such line (owner, 2026-12-05: "each kind owned by
 * one component"), so the label check tells it from a field's label.
 */
export default function SourceNote({ className, children }: { className?: string; children: ReactNode }) {
    return <p className={"business-demand-source-note" + (className ? " " + className : "")} data-part="source-note">{children}</p>;
}
