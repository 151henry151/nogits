import { nip19 } from "nostr-tools";
import { KIND_REPO_ANNOUNCEMENT } from "./kinds";
import type { RepoAnnouncement } from "./types";

export function encodeRepoNaddr(repo: RepoAnnouncement): string {
  return nip19.naddrEncode({
    identifier: repo.id,
    pubkey: repo.event.pubkey,
    kind: KIND_REPO_ANNOUNCEMENT,
    relays: repo.relays.slice(0, 3),
  });
}

export interface DecodedAddr {
  identifier: string;
  pubkey: string;
  kind: number;
  relays: string[];
}

export function decodeNaddr(naddr: string): DecodedAddr | null {
  try {
    const decoded = nip19.decode(naddr);
    if (decoded.type !== "naddr") return null;
    return decoded.data as DecodedAddr;
  } catch {
    return null;
  }
}

export function toAddrString(decoded: DecodedAddr): string {
  return `${decoded.kind}:${decoded.pubkey}:${decoded.identifier}`;
}
