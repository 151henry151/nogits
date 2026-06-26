"use client";

import { use } from "react";
import Link from "next/link";
import { nip19 } from "nostr-tools";
import { useCurrentRepoAddr } from "@/lib/nostr/repo-context";
import { useRepoItems, useStatusMap } from "@/lib/nostr/useThread";
import { KIND_PATCH } from "@/lib/nostr/kinds";
import { ItemListRow } from "@/components/ItemListRow";

export default function PullsPage({ params }: { params: Promise<{ naddr: string }> }) {
  const { naddr } = use(params);
  const repoAddr = useCurrentRepoAddr();
  const { items, loading } = useRepoItems(repoAddr, KIND_PATCH);
  const statusByRoot = useStatusMap(items.map((i) => i.id));

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm text-gray-600">{items.length} patch{items.length === 1 ? "" : "es"}</p>
        <Link
          href={`/repo/${naddr}/pulls/new`}
          className="rounded bg-[#2da44e] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#2c974b]"
        >
          New pull request
        </Link>
      </div>
      <div className="rounded-md border border-gray-200">
        {loading && <p className="px-4 py-3 text-sm text-gray-500">Querying relays…</p>}
        {!loading && items.length === 0 && <p className="px-4 py-3 text-sm text-gray-500">No patches yet.</p>}
        {items.map((item) => (
          <ItemListRow
            key={item.id}
            event={item}
            href={`/repo/${naddr}/pulls/${nip19.neventEncode({ id: item.id, author: item.pubkey })}`}
            statusKind={statusByRoot.get(item.id)?.kind}
          />
        ))}
      </div>
    </div>
  );
}
