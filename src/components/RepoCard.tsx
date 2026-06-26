"use client";

import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import type { RepoAnnouncement } from "@/lib/nostr/types";
import { encodeRepoNaddr } from "@/lib/nostr/naddr";
import { nip19 } from "nostr-tools";

export function RepoCard({ repo }: { repo: RepoAnnouncement }) {
  const naddr = encodeRepoNaddr(repo);
  const npub = nip19.npubEncode(repo.event.pubkey);
  return (
    <Link
      href={`/repo/${naddr}`}
      className="block rounded-md border border-gray-200 p-4 hover:border-gray-400"
    >
      <div className="flex items-baseline gap-2">
        <span className="text-sm text-gray-500">{npub.slice(0, 10)}…</span>
        <span className="text-base font-semibold text-[var(--accent)]">{repo.name}</span>
      </div>
      {repo.description && <p className="mt-1 text-sm text-gray-600">{repo.description}</p>}
      <div className="mt-2 flex items-center gap-3 text-xs text-gray-500">
        {repo.cloneUrls.length > 0 && <span>{repo.cloneUrls.length} clone URL{repo.cloneUrls.length > 1 ? "s" : ""}</span>}
        <span>Updated {formatDistanceToNow(repo.event.created_at * 1000, { addSuffix: true })}</span>
      </div>
    </Link>
  );
}
