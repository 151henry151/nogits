"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { nip19 } from "nostr-tools";
import { useAuth } from "@/lib/nostr/auth";
import { useCurrentRepoAddr } from "@/lib/nostr/repo-context";
import { buildPatchEvent } from "@/lib/nostr/patches";
import { signAndPublish } from "@/lib/nostr/submit";

export default function NewPullPage({ params }: { params: Promise<{ naddr: string }> }) {
  const { naddr } = use(params);
  const { pubkey, signEvent, login } = useAuth();
  const repoAddr = useCurrentRepoAddr();
  const router = useRouter();
  const [subject, setSubject] = useState("");
  const [patchContent, setPatchContent] = useState("");
  const [commitId, setCommitId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!pubkey) {
    return (
      <div className="text-center">
        <p className="mb-4 text-sm text-gray-600">Sign in to submit a pull request.</p>
        <button onClick={login} className="rounded bg-[#2da44e] px-4 py-2 text-sm font-medium text-white">
          Sign in with Nostr
        </button>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim() || !patchContent.trim()) {
      setError("Title and patch content are required.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const unsigned = buildPatchEvent({
        repoAddr,
        subject: subject.trim(),
        patchContent,
        commitId: commitId.trim() || undefined,
      });
      const signed = await signAndPublish(unsigned, signEvent);
      router.push(`/repo/${naddr}/pulls/${nip19.neventEncode({ id: signed.id, author: signed.pubkey })}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to publish patch.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-2 text-xl font-semibold">New pull request</h1>
      <p className="mb-4 text-sm text-gray-600">
        Paste the output of <code>git format-patch --stdout</code> (or a unified diff). This is published
        as a kind 1617 patch event — anyone watching the repo can review and apply it.
      </p>
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <input className="input" placeholder="Title" value={subject} onChange={(e) => setSubject(e.target.value)} />
        <input
          className="input font-mono text-sm"
          placeholder="Commit SHA (optional)"
          value={commitId}
          onChange={(e) => setCommitId(e.target.value)}
        />
        <textarea
          className="input font-mono text-xs"
          placeholder={"diff --git a/file b/file\n..."}
          rows={16}
          value={patchContent}
          onChange={(e) => setPatchContent(e.target.value)}
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="self-start rounded bg-[#2da44e] px-4 py-2 text-sm font-medium text-white hover:bg-[#2c974b] disabled:opacity-50"
        >
          {submitting ? "Publishing…" : "Create pull request"}
        </button>
      </form>
    </div>
  );
}
