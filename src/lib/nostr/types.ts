export interface NostrEvent {
  id: string;
  pubkey: string;
  created_at: number;
  kind: number;
  tags: string[][];
  content: string;
  sig: string;
}

export type UnsignedEvent = Omit<NostrEvent, "id" | "sig" | "pubkey"> & {
  pubkey?: string;
};

export interface RepoAnnouncement {
  event: NostrEvent;
  id: string; // d tag, unique per owner
  name: string;
  description: string;
  cloneUrls: string[];
  webUrls: string[];
  relays: string[];
  maintainers: string[];
  earliestUniqueCommit?: string;
}

export interface IssueOrPatch {
  event: NostrEvent;
  repoAddr: string; // "30617:pubkey:d"
  subject: string;
}

export function tagValue(event: NostrEvent, tagName: string): string | undefined {
  return event.tags.find((t) => t[0] === tagName)?.[1];
}

export function tagValues(event: NostrEvent, tagName: string): string[] {
  return event.tags.filter((t) => t[0] === tagName).map((t) => t[1]);
}
