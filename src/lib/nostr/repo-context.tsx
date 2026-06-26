"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { RepoAnnouncement } from "./types";
import { repoAddr } from "./repo";

const RepoContext = createContext<RepoAnnouncement | null>(null);

export function RepoProvider({ repo, children }: { repo: RepoAnnouncement; children: ReactNode }) {
  return <RepoContext.Provider value={repo}>{children}</RepoContext.Provider>;
}

export function useCurrentRepo(): RepoAnnouncement {
  const repo = useContext(RepoContext);
  if (!repo) throw new Error("useCurrentRepo must be used within RepoProvider");
  return repo;
}

export function useCurrentRepoAddr(): string {
  return repoAddr(useCurrentRepo());
}
