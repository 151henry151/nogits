"use client";

import { useState, type ReactNode } from "react";
import { useAuth } from "@/lib/nostr/auth";
import { useThread } from "@/lib/nostr/useThread";
import { buildReplyEvent, buildStatusEvent } from "@/lib/nostr/issues";
import { signAndPublish } from "@/lib/nostr/submit";
import { UserChip } from "./UserChip";
import { StatusBadge } from "./StatusBadge";
import { formatDistanceToNow } from "date-fns";
import type { NostrEvent } from "@/lib/nostr/types";
import { KIND_STATUS_APPLIED, KIND_STATUS_CLOSED, KIND_STATUS_OPEN } from "@/lib/nostr/kinds";

export function ThreadView({
  rootEvent,
  repoAddr,
  renderRootContent,
  applyLabel = "Apply",
}: {
  rootEvent: NostrEvent;
  repoAddr: string;
  renderRootContent: ReactNode;
  applyLabel?: string;
}) {
  const { pubkey, signEvent, login } = useAuth();
  const { replies, currentStatus, loading } = useThread(rootEvent.id);
  const [reply, setReply] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submitReply() {
    if (!reply.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const unsigned = buildReplyEvent({
        repoAddr,
        content: reply,
        rootEventId: rootEvent.id,
        rootEventPubkey: rootEvent.pubkey,
      });
      await signAndPublish(unsigned, signEvent);
      setReply("");
      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to publish reply.");
    } finally {
      setSubmitting(false);
    }
  }

  async function setStatus(kind: number) {
    setSubmitting(true);
    setError(null);
    try {
      const unsigned = buildStatusEvent(kind as 1630 | 1631 | 1632 | 1633, rootEvent, repoAddr);
      await signAndPublish(unsigned, signEvent);
      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <StatusBadge kind={currentStatus ?? KIND_STATUS_OPEN} />
        <span className="text-sm text-gray-500">
          <UserChip pubkey={rootEvent.pubkey} /> opened {formatDistanceToNow(rootEvent.created_at * 1000, { addSuffix: true })}
        </span>
      </div>

      <div className="rounded-md border border-gray-200">
        <ThreadComment pubkey={rootEvent.pubkey} createdAt={rootEvent.created_at}>
          {renderRootContent}
        </ThreadComment>
        {!loading &&
          replies.map((r) => (
            <ThreadComment key={r.id} pubkey={r.pubkey} createdAt={r.created_at}>
              <p className="whitespace-pre-wrap text-sm">{r.content}</p>
            </ThreadComment>
          ))}
      </div>

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      {pubkey ? (
        <div className="mt-4">
          <textarea
            className="input w-full"
            rows={4}
            placeholder="Leave a comment"
            value={reply}
            onChange={(e) => setReply(e.target.value)}
          />
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              onClick={submitReply}
              disabled={submitting}
              className="rounded bg-[#2da44e] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#2c974b] disabled:opacity-50"
            >
              Comment
            </button>
            <button
              onClick={() => setStatus(KIND_STATUS_CLOSED)}
              disabled={submitting}
              className="rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50"
            >
              Close
            </button>
            <button
              onClick={() => setStatus(KIND_STATUS_APPLIED)}
              disabled={submitting}
              className="rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50"
            >
              {applyLabel}
            </button>
            <button
              onClick={() => setStatus(KIND_STATUS_OPEN)}
              disabled={submitting}
              className="rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50"
            >
              Reopen
            </button>
          </div>
        </div>
      ) : (
        <button onClick={login} className="mt-4 rounded bg-[#2da44e] px-4 py-2 text-sm font-medium text-white">
          Sign in to comment
        </button>
      )}
    </div>
  );
}

function ThreadComment({
  pubkey,
  createdAt,
  children,
}: {
  pubkey: string;
  createdAt: number;
  children: ReactNode;
}) {
  return (
    <div className="border-b border-gray-200 p-4 last:border-b-0">
      <div className="mb-2 flex items-center gap-2 text-xs text-gray-500">
        <UserChip pubkey={pubkey} />
        <span>commented {formatDistanceToNow(createdAt * 1000, { addSuffix: true })}</span>
      </div>
      {children}
    </div>
  );
}
