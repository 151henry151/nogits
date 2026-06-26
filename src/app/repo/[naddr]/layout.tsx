"use client";

import { use } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { nip19 } from "nostr-tools";
import { useRepoByNaddr } from "@/lib/nostr/useRepo";
import { RepoProvider } from "@/lib/nostr/repo-context";

export default function RepoLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ naddr: string }>;
}) {
  const { naddr } = use(params);
  const { repo, loading, notFound } = useRepoByNaddr(naddr);
  const pathname = usePathname();

  if (loading) return <p className="text-sm text-gray-500">Loading repository…</p>;
  if (notFound || !repo) return <p className="text-sm text-red-600">Repository not found on configured relays.</p>;

  const npub = nip19.npubEncode(repo.event.pubkey);
  const base = `/repo/${naddr}`;
  const tabs = [
    { href: base, label: "Overview", exact: true },
    { href: `${base}/issues`, label: "Issues" },
    { href: `${base}/pulls`, label: "Pull requests" },
  ];

  return (
    <RepoProvider repo={repo}>
      <div>
        <div className="mb-4 border-b border-gray-200 pb-4">
          <div className="flex items-baseline gap-2">
            <Link href={`/p/${npub}`} className="text-sm text-gray-500 hover:underline">
              {npub.slice(0, 10)}…
            </Link>
            <span className="text-xl font-semibold">{repo.name}</span>
          </div>
          {repo.description && <p className="mt-1 text-sm text-gray-600">{repo.description}</p>}
        </div>
        <nav className="mb-4 flex gap-4 border-b border-gray-200 text-sm">
          {tabs.map((tab) => {
            const active = tab.exact ? pathname === tab.href : pathname.startsWith(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`-mb-px border-b-2 px-1 py-2 ${
                  active ? "border-[#fd8c73] font-medium text-black" : "border-transparent text-gray-600 hover:text-black"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
        {children}
      </div>
    </RepoProvider>
  );
}
