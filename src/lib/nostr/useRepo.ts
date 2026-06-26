"use client";

import { useEffect, useState } from "react";
import { KIND_REPO_ANNOUNCEMENT } from "./kinds";
import { querySync } from "./pool";
import { parseRepoAnnouncement } from "./repo";
import { decodeNaddr } from "./naddr";
import type { RepoAnnouncement } from "./types";
import { loadRelays } from "./relays";

export function useRepoByNaddr(naddr: string) {
  const [repo, setRepo] = useState<RepoAnnouncement | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setNotFound(false);
    const decoded = decodeNaddr(naddr);
    if (!decoded || decoded.kind !== KIND_REPO_ANNOUNCEMENT) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    const relays = decoded.relays?.length ? [...new Set([...decoded.relays, ...loadRelays()])] : loadRelays();
    querySync(
      { kinds: [KIND_REPO_ANNOUNCEMENT], authors: [decoded.pubkey], "#d": [decoded.identifier] },
      relays,
    )
      .then((events) => {
        if (cancelled) return;
        const latest = events.sort((a, b) => b.created_at - a.created_at)[0];
        const parsed = latest ? parseRepoAnnouncement(latest) : null;
        if (parsed) setRepo(parsed);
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
  }, [naddr]);

  return { repo, loading, notFound };
}
