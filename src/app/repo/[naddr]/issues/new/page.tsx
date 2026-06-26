"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { nip19 } from "nostr-tools";
import { useAuth } from "@/lib/nostr/auth";
import { useCurrentRepoAddr } from "@/lib/nostr/repo-context";
import { buildIssueEvent } from "@/lib/nostr/issues";
import { signAndPublish } from "@/lib/nostr/submit";

export default function NewIssuePage({ params }: { params: Promise<{ naddr: string }> }) {
  const { naddr } = use(params);
  const { pubkey, signEvent, login } = useAuth();
  const repoAddr = useCurrentRepoAddr();
  const router = useRouter();
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!pubkey) {
    return (
      <div className="text-center">
        <p className="mb-4 text-sm text-gray-600">Sign in to open an issue.</p>
        <button onClick={login} className="rounded bg-[#2da44e] px-4 py-2 text-sm font-medium text-white">
          Sign in with Nostr
        </button>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) {
      setError("Description is required.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const unsigned = buildIssueEvent({ repoAddr, subject: subject.trim() || undefined, content });
      const signed = await signAndPublish(unsigned, signEvent);
      router.push(`/repo/${naddr}/issues/${nip19.neventEncode({ id: signed.id, author: signed.pubkey })}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to publish issue.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-4 text-xl font-semibold">New issue</h1>
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <input
          className="input"
          placeholder="Title"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />
        <textarea
          className="input"
          placeholder="Describe the issue…"
          rows={10}
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="self-start rounded bg-[#2da44e] px-4 py-2 text-sm font-medium text-white hover:bg-[#2c974b] disabled:opacity-50"
        >
          {submitting ? "Publishing…" : "Submit new issue"}
        </button>
      </form>
    </div>
  );
}
