"use client";

import { useCurrentRepo } from "@/lib/nostr/repo-context";

export default function RepoOverviewPage() {
  const repo = useCurrentRepo();

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <div className="md:col-span-2">
        <div className="rounded-md border border-gray-200 p-4">
          <h2 className="mb-2 text-sm font-semibold text-gray-700">About</h2>
          <p className="text-sm text-gray-700">{repo.description || "No description provided."}</p>
        </div>
      </div>
      <div className="flex flex-col gap-4">
        <div className="rounded-md border border-gray-200 p-4">
          <h2 className="mb-2 text-sm font-semibold text-gray-700">Clone</h2>
          {repo.cloneUrls.length === 0 && <p className="text-sm text-gray-500">No clone URL set.</p>}
          <ul className="flex flex-col gap-2">
            {repo.cloneUrls.map((url) => (
              <li key={url}>
                <code className="block break-all rounded bg-[var(--canvas-subtle)] px-2 py-1 text-xs">
                  git clone {url}
                </code>
              </li>
            ))}
          </ul>
        </div>
        {repo.webUrls.length > 0 && (
          <div className="rounded-md border border-gray-200 p-4">
            <h2 className="mb-2 text-sm font-semibold text-gray-700">Web</h2>
            <ul className="flex flex-col gap-1 text-sm">
              {repo.webUrls.map((url) => (
                <li key={url}>
                  <a href={url} target="_blank" rel="noreferrer" className="link">
                    {url}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="rounded-md border border-gray-200 p-4">
          <h2 className="mb-2 text-sm font-semibold text-gray-700">Maintainers</h2>
          <ul className="flex flex-col gap-1 text-xs text-gray-600">
            {repo.maintainers.map((pk) => (
              <li key={pk} className="break-all">
                {pk}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
