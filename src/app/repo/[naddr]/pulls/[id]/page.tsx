"use client";

import { use } from "react";
import { useEventByNevent } from "@/lib/nostr/useEvent";
import { useCurrentRepoAddr } from "@/lib/nostr/repo-context";
import { issueSubject } from "@/lib/nostr/issues";
import { ThreadView } from "@/components/ThreadView";
import { DiffView } from "@/components/DiffView";
import { tagValue } from "@/lib/nostr/types";

export default function PullDetailPage({ params }: { params: Promise<{ naddr: string; id: string }> }) {
  const { id } = use(params);
  const { event, loading, notFound } = useEventByNevent(id);
  const repoAddr = useCurrentRepoAddr();

  if (loading) return <p className="text-sm text-gray-500">Loading pull request…</p>;
  if (notFound || !event) return <p className="text-sm text-red-600">Pull request not found.</p>;

  const commit = tagValue(event, "commit");

  return (
    <div>
      <h1 className="mb-1 text-xl font-semibold">{issueSubject(event)}</h1>
      {commit && <p className="mb-3 font-mono text-xs text-gray-500">commit {commit}</p>}
      <ThreadView
        rootEvent={event}
        repoAddr={repoAddr}
        applyLabel="Mark applied"
        renderRootContent={<DiffView patch={event.content} />}
      />
    </div>
  );
}
