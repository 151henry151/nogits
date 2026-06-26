import type { NostrEvent, UnsignedEvent } from "./types";
import { publish } from "./pool";

export async function signAndPublish(
  unsigned: UnsignedEvent,
  signEvent: (event: UnsignedEvent) => Promise<NostrEvent>,
): Promise<NostrEvent> {
  const signed = await signEvent(unsigned);
  await publish(signed);
  return signed;
}
