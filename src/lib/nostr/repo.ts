import { KIND_REPO_ANNOUNCEMENT } from "./kinds";
import type { NostrEvent, RepoAnnouncement, UnsignedEvent } from "./types";
import { tagValue, tagValues } from "./types";
import { loadRelays } from "./relays";

export function parseRepoAnnouncement(event: NostrEvent): RepoAnnouncement | null {
  if (event.kind !== KIND_REPO_ANNOUNCEMENT) return null;
  const id = tagValue(event, "d");
  if (!id) return null;
  return {
    event,
    id,
    name: tagValue(event, "name") || id,
    description: tagValue(event, "description") || "",
    cloneUrls: tagValues(event, "clone"),
    webUrls: tagValues(event, "web"),
    relays: event.tags.find((t) => t[0] === "relays")?.slice(1) ?? [],
    maintainers: event.tags.find((t) => t[0] === "maintainers")?.slice(1) ?? [event.pubkey],
    earliestUniqueCommit: tagValue(event, "r"),
  };
}

export function repoAddr(repo: RepoAnnouncement): string {
  return `${KIND_REPO_ANNOUNCEMENT}:${repo.event.pubkey}:${repo.id}`;
}

export function addrToFilterTag(addr: string): string {
  return addr; // used directly as #a tag value
}

export interface NewRepoInput {
  id: string;
  name: string;
  description: string;
  cloneUrls: string[];
  webUrls: string[];
  maintainers: string[];
}

export function buildRepoAnnouncementEvent(input: NewRepoInput): UnsignedEvent {
  const tags: string[][] = [
    ["d", input.id],
    ["name", input.name],
    ["description", input.description],
  ];
  for (const url of input.cloneUrls) tags.push(["clone", url]);
  for (const url of input.webUrls) tags.push(["web", url]);
  if (input.maintainers.length) tags.push(["maintainers", ...input.maintainers]);
  tags.push(["relays", ...loadRelays()]);

  return {
    kind: KIND_REPO_ANNOUNCEMENT,
    created_at: Math.floor(Date.now() / 1000),
    tags,
    content: "",
  };
}
