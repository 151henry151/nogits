import { KIND_METADATA } from "./kinds";
import type { NostrEvent } from "./types";

export interface Profile {
  name?: string;
  display_name?: string;
  picture?: string;
  about?: string;
  nip05?: string;
}

export function parseProfile(event: NostrEvent | undefined): Profile {
  if (!event || event.kind !== KIND_METADATA) return {};
  try {
    return JSON.parse(event.content);
  } catch {
    return {};
  }
}

export function displayName(profile: Profile, fallback: string): string {
  return profile.display_name || profile.name || fallback;
}
