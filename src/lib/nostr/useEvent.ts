"use client";

import { useEffect, useState } from "react";
import { nip19 } from "nostr-tools";
import { querySync } from "./pool";
import type { NostrEvent } from "./types";

export function useEventByNevent(nevent: string) {
  const [event, setEvent] = useState<NostrEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setNotFound(false);
    let id: string;
    try {
      const decoded = nip19.decode(nevent);
      if (decoded.type === "nevent") id = decoded.data.id;
      else if (decoded.type === "note") id = decoded.data;
      else {
        setNotFound(true);
        setLoading(false);
        return;
      }
    } catch {
      setNotFound(true);
      setLoading(false);
      return;
    }
    querySync({ ids: [id] })
      .then((events) => {
        if (cancelled) return;
        if (events[0]) setEvent(events[0]);
        else setNotFound(true);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setNotFound(true);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [nevent]);

  return { event, loading, notFound };
}
