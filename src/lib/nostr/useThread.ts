"use client";

import { useEffect, useState } from "react";
import { querySync } from "./pool";
import { KIND_REPLY, STATUS_KINDS } from "./kinds";
import type { NostrEvent } from "./types";

export function useRepoItems(repoAddr: string, kind: number) {
  const [items, setItems] = useState<NostrEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    querySync({ kinds: [kind], "#a": [repoAddr], limit: 200 })
      .then((events) => {
        if (cancelled) return;
        setItems(events.sort((a, b) => b.created_at - a.created_at));
        setLoading(false);
      })
      .catch(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [repoAddr, kind]);

  return { items, loading };
}

export function useStatusMap(ids: string[]) {
  const [statusByRoot, setStatusByRoot] = useState<Map<string, NostrEvent>>(new Map());

  useEffect(() => {
    if (ids.length === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStatusByRoot(new Map());
      return;
    }
    let cancelled = false;
    querySync({ kinds: [...STATUS_KINDS], "#e": ids, limit: 500 }).then((events) => {
      if (cancelled) return;
      const sorted = events.sort((a, b) => b.created_at - a.created_at);
      const map = new Map<string, NostrEvent>();
      for (const ev of sorted) {
        const rootTag = ev.tags.find((t) => t[0] === "e")?.[1];
        if (rootTag && !map.has(rootTag)) map.set(rootTag, ev);
      }
      setStatusByRoot(map);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids.join(",")]);

  return statusByRoot;
}

export function useThread(rootId: string) {
  const [replies, setReplies] = useState<NostrEvent[]>([]);
  const [statusEvents, setStatusEvents] = useState<NostrEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    Promise.all([
      querySync({ kinds: [KIND_REPLY], "#e": [rootId], limit: 200 }),
      querySync({ kinds: [...STATUS_KINDS], "#e": [rootId], limit: 50 }),
    ])
      .then(([r, s]) => {
        if (cancelled) return;
        setReplies(r.sort((a, b) => a.created_at - b.created_at));
        setStatusEvents(s.sort((a, b) => b.created_at - a.created_at));
        setLoading(false);
      })
      .catch(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [rootId]);

  const currentStatus = statusEvents[0]?.kind;

  return { replies, statusEvents, currentStatus, loading };
}
