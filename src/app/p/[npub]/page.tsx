"use client";

import { use } from "react";
import { nip19 } from "nostr-tools";
import { useProfile } from "@/lib/nostr/useProfile";
import { displayName } from "@/lib/nostr/profile";
import { useRepos } from "@/lib/nostr/useRepos";
import { RepoCard } from "@/components/RepoCard";

export default function ProfilePage({ params }: { params: Promise<{ npub: string }> }) {
  const { npub } = use(params);
  let pubkey: string | null = null;
  try {
    const decoded = nip19.decode(npub);
    if (decoded.type === "npub") pubkey = decoded.data;
  } catch {
    pubkey = null;
  }

  const profile = useProfile(pubkey ?? undefined);
  const { repos, loading } = useRepos({ authors: pubkey ? [pubkey] : [] });

  if (!pubkey) return <p className="text-sm text-red-600">Invalid npub.</p>;

  return (
    <div>
      <div className="mb-6 flex items-center gap-4">
        {profile.picture ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profile.picture} alt="" className="h-16 w-16 rounded-full" />
        ) : (
          <span className="h-16 w-16 rounded-full bg-gray-300" />
        )}
        <div>
          <h1 className="text-xl font-semibold">{displayName(profile, npub.slice(0, 14) + "…")}</h1>
          {profile.nip05 && <p className="text-sm text-gray-500">{profile.nip05}</p>}
          {profile.about && <p className="mt-1 max-w-lg text-sm text-gray-600">{profile.about}</p>}
          <p className="mt-1 break-all font-mono text-xs text-gray-400">{npub}</p>
        </div>
      </div>

      <h2 className="mb-3 text-lg font-semibold">Repositories</h2>
      {loading && <p className="text-sm text-gray-500">Querying relays…</p>}
      {!loading && repos.length === 0 && <p className="text-sm text-gray-500">No repositories announced.</p>}
      <div className="flex flex-col gap-3">
        {repos.map((repo) => (
          <RepoCard key={`${repo.event.pubkey}:${repo.id}`} repo={repo} />
        ))}
      </div>
    </div>
  );
}
