"use client";

import Link from "next/link";
import { nip19 } from "nostr-tools";
import { useProfile } from "@/lib/nostr/useProfile";
import { displayName } from "@/lib/nostr/profile";

export function UserChip({ pubkey }: { pubkey: string }) {
  const profile = useProfile(pubkey);
  const npub = nip19.npubEncode(pubkey);
  const name = displayName(profile, npub.slice(0, 10) + "…");

  return (
    <Link href={`/p/${npub}`} className="inline-flex items-center gap-1.5 hover:underline">
      {profile.picture ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={profile.picture} alt="" className="h-5 w-5 rounded-full" />
      ) : (
        <span className="h-5 w-5 rounded-full bg-gray-300" />
      )}
      <span className="font-medium text-gray-900">{name}</span>
    </Link>
  );
}
