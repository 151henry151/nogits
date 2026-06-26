"use client";

import { useEffect, useState } from "react";
import { KIND_REPO_ANNOUNCEMENT } from "./kinds";
import { querySync } from "./pool";
import { parseRepoAnnouncement } from "./repo";
import type { RepoAnnouncement } from "./types";

export function useRepos(opts?: { authors?: string[] }) {
  const [repos, setRepos] = useState<RepoAnnouncement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    querySync({ kinds: [KIND_REPO_ANNOUNCEMENT], authors: opts?.authors, limit: 100 })
      .then((events) => {
        if (cancelled) return;
        const parsed = events
          .map(parseRepoAnnouncement)
          .filter((r): r is RepoAnnouncement => !!r)
          .sort((a, b) => b.event.created_at - a.event.created_at);
        // de-dupe by id+pubkey, keep newest
        const seen = new Map<string, RepoAnnouncement>();
        for (const r of parsed) {
          const key = `${r.event.pubkey}:${r.id}`;
          if (!seen.has(key)) seen.set(key, r);
        }
        setRepos(Array.from(seen.values()));
        setLoading(false);
      })
      .catch(() => setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts?.authors?.join(",")]);

  return { repos, loading };
}
