"use client";

import { useEffect, useState } from "react";
import { querySync } from "./pool";
import { KIND_METADATA } from "./kinds";
import { parseProfile, type Profile } from "./profile";

const cache = new Map<string, Profile>();

export function useProfile(pubkey: string | undefined) {
  const [profile, setProfile] = useState<Profile>(pubkey ? cache.get(pubkey) ?? {} : {});

  useEffect(() => {
    if (!pubkey) return;
    if (cache.has(pubkey)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing with external cache, not derived data
      setProfile(cache.get(pubkey)!);
      return;
    }
    let cancelled = false;
    querySync({ kinds: [KIND_METADATA], authors: [pubkey], limit: 1 }).then((events) => {
      if (cancelled) return;
      const parsed = parseProfile(events[0]);
      cache.set(pubkey, parsed);
      setProfile(parsed);
    });
    return () => {
      cancelled = true;
    };
  }, [pubkey]);

  return profile;
}
