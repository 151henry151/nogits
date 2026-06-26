// NIP-34: git stuff over Nostr
export const KIND_REPO_ANNOUNCEMENT = 30617;
export const KIND_REPO_STATE = 30618;
export const KIND_PATCH = 1617;
export const KIND_ISSUE = 1621;
export const KIND_REPLY = 1622; // comment on an issue or patch
export const KIND_STATUS_OPEN = 1630;
export const KIND_STATUS_APPLIED = 1631; // patch merged / issue resolved
export const KIND_STATUS_CLOSED = 1632;
export const KIND_STATUS_DRAFT = 1633;

export const KIND_METADATA = 0;
export const KIND_RELAY_LIST = 10002;

export const STATUS_KINDS = [
  KIND_STATUS_OPEN,
  KIND_STATUS_APPLIED,
  KIND_STATUS_CLOSED,
  KIND_STATUS_DRAFT,
] as const;

export function statusLabel(kind: number): string {
  switch (kind) {
    case KIND_STATUS_OPEN:
      return "open";
    case KIND_STATUS_APPLIED:
      return "applied";
    case KIND_STATUS_CLOSED:
      return "closed";
    case KIND_STATUS_DRAFT:
      return "draft";
    default:
      return "open";
  }
}
