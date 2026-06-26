import { statusLabel, KIND_STATUS_OPEN, KIND_STATUS_APPLIED, KIND_STATUS_CLOSED } from "@/lib/nostr/kinds";

export function StatusBadge({ kind }: { kind: number }) {
  const label = statusLabel(kind);
  const color =
    kind === KIND_STATUS_OPEN
      ? "bg-[#1a7f37] text-white"
      : kind === KIND_STATUS_APPLIED
        ? "bg-[#8250df] text-white"
        : kind === KIND_STATUS_CLOSED
          ? "bg-[#cf222e] text-white"
          : "bg-gray-400 text-white";

  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium capitalize ${color}`}>
      {label}
    </span>
  );
}
