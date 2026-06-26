"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/nostr/auth";
import { buildRepoAnnouncementEvent } from "@/lib/nostr/repo";
import { signAndPublish } from "@/lib/nostr/submit";
import { encodeRepoNaddr } from "@/lib/nostr/naddr";
import { parseRepoAnnouncement } from "@/lib/nostr/repo";

export default function NewRepoPage() {
  const { pubkey, signEvent, login } = useAuth();
  const router = useRouter();
  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [cloneUrls, setCloneUrls] = useState("");
  const [webUrls, setWebUrls] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!pubkey) {
    return (
      <div className="mx-auto max-w-md text-center">
        <p className="mb-4 text-sm text-gray-600">Sign in with a Nostr extension to announce a repository.</p>
        <button
          onClick={login}
          className="rounded bg-[#2da44e] px-4 py-2 text-sm font-medium text-white hover:bg-[#2c974b]"
        >
          Sign in with Nostr
        </button>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!id.trim() || !name.trim()) {
      setError("Repository id and name are required.");
      return;
    }
    setSubmitting(true);
    try {
      const unsigned = buildRepoAnnouncementEvent({
        id: id.trim(),
        name: name.trim(),
        description: description.trim(),
        cloneUrls: cloneUrls
          .split(/\s+/)
          .map((s) => s.trim())
          .filter(Boolean),
        webUrls: webUrls
          .split(/\s+/)
          .map((s) => s.trim())
          .filter(Boolean),
        maintainers: [pubkey!],
      });
      const signed = await signAndPublish(unsigned, signEvent);
      const repo = parseRepoAnnouncement(signed);
      if (repo) {
        router.push(`/repo/${encodeRepoNaddr(repo)}`);
      } else {
        router.push("/");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to publish repository.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-4 text-xl font-semibold">Announce a new repository</h1>
      <p className="mb-6 text-sm text-gray-600">
        This publishes a NIP-34 repository announcement event (kind 30617) to your relays. It
        doesn&apos;t host any git data itself — point the clone URL at a real git remote (GitHub,
        a self-hosted server, a GRASP relay, etc).
      </p>
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <Field label="Repository id (the unique slug, e.g. my-project)">
          <input
            className="input"
            value={id}
            onChange={(e) => setId(e.target.value)}
            placeholder="my-project"
          />
        </Field>
        <Field label="Name">
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="My Project" />
        </Field>
        <Field label="Description">
          <textarea
            className="input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />
        </Field>
        <Field label="Clone URL(s) — whitespace separated">
          <textarea
            className="input font-mono text-sm"
            value={cloneUrls}
            onChange={(e) => setCloneUrls(e.target.value)}
            rows={2}
            placeholder="https://github.com/me/my-project.git"
          />
        </Field>
        <Field label="Web URL(s) — whitespace separated, optional">
          <input className="input" value={webUrls} onChange={(e) => setWebUrls(e.target.value)} />
        </Field>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="self-start rounded bg-[#2da44e] px-4 py-2 text-sm font-medium text-white hover:bg-[#2c974b] disabled:opacity-50"
        >
          {submitting ? "Publishing…" : "Publish repository"}
        </button>
      </form>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium text-gray-700">{label}</span>
      {children}
    </label>
  );
}
