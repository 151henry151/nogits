"use client";

import { use } from "react";
import { useEventByNevent } from "@/lib/nostr/useEvent";
import { useCurrentRepoAddr } from "@/lib/nostr/repo-context";
import { issueSubject } from "@/lib/nostr/issues";
import { ThreadView } from "@/components/ThreadView";

export default function IssueDetailPage({ params }: { params: Promise<{ naddr: string; id: string }> }) {
  const { id } = use(params);
  const { event, loading, notFound } = useEventByNevent(id);
  const repoAddr = useCurrentRepoAddr();

  if (loading) return <p className="text-sm text-gray-500">Loading issue…</p>;
  if (notFound || !event) return <p className="text-sm text-red-600">Issue not found.</p>;

  return (
    <div>
      <h1 className="mb-3 text-xl font-semibold">{issueSubject(event)}</h1>
      <ThreadView
        rootEvent={event}
        repoAddr={repoAddr}
        applyLabel="Mark resolved"
        renderRootContent={<p className="whitespace-pre-wrap text-sm">{event.content}</p>}
      />
    </div>
  );
}
