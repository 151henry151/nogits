export const DEFAULT_RELAYS = [
  "wss://relay.damus.io",
  "wss://relay.nostr.band",
  "wss://nos.lol",
  "wss://relay.primal.net",
  "wss://nostr.wine",
];

export function loadRelays(): string[] {
  if (typeof window === "undefined") return DEFAULT_RELAYS;
  try {
    const raw = window.localStorage.getItem("nogits:relays");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch {
    // ignore
  }
  return DEFAULT_RELAYS;
}

export function saveRelays(relays: string[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem("nogits:relays", JSON.stringify(relays));
}
