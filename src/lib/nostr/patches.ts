import { KIND_PATCH } from "./kinds";
import type { UnsignedEvent } from "./types";

export interface BuildPatchInput {
  repoAddr: string;
  repoRelay?: string;
  subject: string;
  patchContent: string; // raw `git format-patch` style diff text
  commitId?: string;
  parentCommitId?: string;
}

export function buildPatchEvent(input: BuildPatchInput): UnsignedEvent {
  const tags: string[][] = [["a", input.repoAddr, input.repoRelay ?? ""]];
  tags.push(["subject", input.subject]);
  if (input.commitId) tags.push(["commit", input.commitId]);
  if (input.parentCommitId) tags.push(["parent-commit", input.parentCommitId]);
  return {
    kind: KIND_PATCH,
    created_at: Math.floor(Date.now() / 1000),
    tags,
    content: input.patchContent,
  };
}
