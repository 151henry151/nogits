"use client";

import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import type { NostrEvent } from "@/lib/nostr/types";
import { issueSubject } from "@/lib/nostr/issues";
import { tagValue } from "@/lib/nostr/types";
import { UserChip } from "./UserChip";
import { StatusBadge } from "./StatusBadge";
import { KIND_STATUS_OPEN } from "@/lib/nostr/kinds";

export function ItemListRow({
  event,
  href,
  statusKind,
}: {
  event: NostrEvent;
  href: string;
  statusKind?: number;
}) {
  const subject = issueSubject(event);
  const commit = tagValue(event, "commit");
  return (
    <Link href={href} className="flex items-start justify-between gap-3 border-b border-gray-200 px-4 py-3 hover:bg-[var(--canvas-subtle)]">
      <div className="min-w-0">
        <p className="truncate font-medium text-gray-900">{subject}</p>
        <p className="mt-0.5 text-xs text-gray-500">
          <UserChip pubkey={event.pubkey} /> opened {formatDistanceToNow(event.created_at * 1000, { addSuffix: true })}
          {commit && <span className="ml-2 font-mono">#{commit.slice(0, 7)}</span>}
        </p>
      </div>
      <StatusBadge kind={statusKind ?? KIND_STATUS_OPEN} />
    </Link>
  );
}
