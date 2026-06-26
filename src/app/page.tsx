"use client";

import Link from "next/link";
import { useRepos } from "@/lib/nostr/useRepos";
import { RepoCard } from "@/components/RepoCard";

export default function ExplorePage() {
  const { repos, loading } = useRepos();

  return (
    <div>
      <div className="mb-6 rounded-md border border-gray-200 bg-[var(--canvas-subtle)] p-6">
        <h1 className="text-2xl font-semibold">GitHub, on Nostr.</h1>
        <p className="mt-2 max-w-2xl text-sm text-gray-600">
          Repositories, issues, and pull requests as Nostr events (NIP-34). No central server owns
          your data — sign in with your Nostr key and publish to any relay. Git hosting stays on
          whatever git remote you already use; nogits just adds the social layer on top.
        </p>
        <Link
          href="/new"
          className="mt-4 inline-block rounded bg-[#2da44e] px-4 py-2 text-sm font-medium text-white hover:bg-[#2c974b]"
        >
          Announce a repository
        </Link>
      </div>

      <h2 className="mb-3 text-lg font-semibold">Recently announced repositories</h2>
      {loading && <p className="text-sm text-gray-500">Querying relays…</p>}
      {!loading && repos.length === 0 && (
        <p className="text-sm text-gray-500">
          No repositories found on your configured relays yet. Be the first to{" "}
          <Link href="/new" className="link">
            announce one
          </Link>
          .
        </p>
      )}
      <div className="flex flex-col gap-3">
        {repos.map((repo) => (
          <RepoCard key={`${repo.event.pubkey}:${repo.id}`} repo={repo} />
        ))}
      </div>
    </div>
  );
}
