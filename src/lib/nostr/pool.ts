import { SimplePool } from "nostr-tools/pool";
import type { Filter } from "nostr-tools/filter";
import { loadRelays } from "./relays";
import type { NostrEvent } from "./types";

let pool: SimplePool | null = null;

export function getPool(): SimplePool {
  if (!pool) pool = new SimplePool();
  return pool;
}

export function querySync(filter: Filter, relays?: string[]): Promise<NostrEvent[]> {
  const p = getPool();
  const relayList = relays ?? loadRelays();
  return p.querySync(relayList, filter) as unknown as Promise<NostrEvent[]>;
}

export function subscribe(
  filter: Filter,
  onEvent: (event: NostrEvent) => void,
  relays?: string[],
) {
  const p = getPool();
  const relayList = relays ?? loadRelays();
  const sub = p.subscribeMany(relayList, filter, {
    onevent: (event) => onEvent(event as unknown as NostrEvent),
  });
  return () => sub.close();
}

export async function publish(event: NostrEvent, relays?: string[]): Promise<string[]> {
  const p = getPool();
  const relayList = relays ?? loadRelays();
  const results = await Promise.allSettled(p.publish(relayList, event as never));
  const ok = results
    .map((r, i) => (r.status === "fulfilled" ? relayList[i] : null))
    .filter((r): r is string => !!r);
  if (ok.length === 0) {
    throw new Error("Failed to publish to any relay");
  }
  return ok;
}
