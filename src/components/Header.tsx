"use client";

import Link from "next/link";
import { useAuth } from "@/lib/nostr/auth";

export function Header() {
  const { pubkey, npub, hasExtension, loading, login, logout } = useAuth();

  return (
    <header className="bg-[#24292f] text-white">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold text-lg">
          <GitBranchMark />
          nogits
        </Link>
        <nav className="flex flex-1 items-center gap-4 text-sm text-gray-200">
          <Link href="/" className="hover:text-white">
            Explore
          </Link>
          {pubkey && (
            <Link href="/new" className="hover:text-white">
              New repository
            </Link>
          )}
        </nav>
        <div className="flex items-center gap-3">
          {!loading && pubkey ? (
            <>
              <Link
                href={`/p/${npub}`}
                className="text-sm text-gray-200 hover:text-white"
                title={pubkey}
              >
                {npub?.slice(0, 12)}…
              </Link>
              <button
                onClick={logout}
                className="rounded border border-gray-500 px-3 py-1 text-sm hover:bg-gray-700"
              >
                Sign out
              </button>
            </>
          ) : (
            <button
              onClick={login}
              className="rounded bg-[#2da44e] px-3 py-1.5 text-sm font-medium hover:bg-[#2c974b]"
            >
              {hasExtension ? "Sign in with Nostr" : "Get a Nostr extension"}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

function GitBranchMark() {
  return (
    <svg viewBox="0 0 16 16" width="24" height="24" fill="currentColor" aria-hidden="true">
      <path d="M9.5 3.25a2.25 2.25 0 1 1 3 2.122V6A2.5 2.5 0 0 1 10 8.5H6a1 1 0 0 0-1 1v1.128a2.251 2.251 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.5 0v1.836A2.493 2.493 0 0 1 6 7h4a1 1 0 0 0 1-1v-.628A2.25 2.25 0 0 1 9.5 3.25Zm-6 0a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Zm8.25-.75a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5ZM4.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z" />
    </svg>
  );
}
