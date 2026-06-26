import { KIND_ISSUE, KIND_REPLY, STATUS_KINDS, KIND_STATUS_OPEN } from "./kinds";
import type { NostrEvent, UnsignedEvent } from "./types";
import { tagValue } from "./types";

export interface BuildThreadItemInput {
  repoAddr: string;
  repoRelay?: string;
  subject?: string;
  content: string;
  rootEventId?: string; // when replying
  rootEventPubkey?: string;
}

export function buildIssueEvent(input: BuildThreadItemInput): UnsignedEvent {
  const tags: string[][] = [["a", input.repoAddr, input.repoRelay ?? ""]];
  if (input.subject) tags.push(["subject", input.subject]);
  return {
    kind: KIND_ISSUE,
    created_at: Math.floor(Date.now() / 1000),
    tags,
    content: input.content,
  };
}

export function buildReplyEvent(input: BuildThreadItemInput): UnsignedEvent {
  const tags: string[][] = [["a", input.repoAddr, input.repoRelay ?? ""]];
  if (input.rootEventId) {
    tags.push(["e", input.rootEventId, input.repoRelay ?? "", "root"]);
    if (input.rootEventPubkey) tags.push(["p", input.rootEventPubkey]);
  }
  return {
    kind: KIND_REPLY,
    created_at: Math.floor(Date.now() / 1000),
    tags,
    content: input.content,
  };
}

export function buildStatusEvent(
  kind: (typeof STATUS_KINDS)[number],
  targetEvent: NostrEvent,
  repoAddr: string,
): UnsignedEvent {
  return {
    kind,
    created_at: Math.floor(Date.now() / 1000),
    tags: [
      ["e", targetEvent.id, "", "root"],
      ["a", repoAddr],
      ["p", targetEvent.pubkey],
    ],
    content: "",
  };
}

export function issueSubject(event: NostrEvent): string {
  return tagValue(event, "subject") || event.content.slice(0, 80) || "(untitled)";
}

export function defaultStatusKind(): number {
  return KIND_STATUS_OPEN;
}
