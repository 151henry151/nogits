"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { nip19 } from "nostr-tools";
import type { NostrEvent, UnsignedEvent } from "./types";

interface Nip07Provider {
  getPublicKey(): Promise<string>;
  signEvent(event: UnsignedEvent): Promise<NostrEvent>;
  getRelays?(): Promise<Record<string, { read: boolean; write: boolean }>>;
}

declare global {
  interface Window {
    nostr?: Nip07Provider;
  }
}

interface AuthState {
  pubkey: string | null;
  npub: string | null;
  hasExtension: boolean;
  loading: boolean;
  login: () => Promise<void>;
  logout: () => void;
  signEvent: (event: UnsignedEvent) => Promise<NostrEvent>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [pubkey, setPubkey] = useState<string | null>(null);
  const [hasExtension, setHasExtension] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHasExtension(typeof window !== "undefined" && !!window.nostr);
    const stored = typeof window !== "undefined" ? window.localStorage.getItem("nogits:pubkey") : null;
    if (stored) setPubkey(stored);
    setLoading(false);
  }, []);

  const login = useCallback(async () => {
    if (!window.nostr) {
      window.open("https://github.com/nostr-protocol/nips/blob/master/07.md", "_blank");
      return;
    }
    const pk = await window.nostr.getPublicKey();
    setPubkey(pk);
    window.localStorage.setItem("nogits:pubkey", pk);
  }, []);

  const logout = useCallback(() => {
    setPubkey(null);
    window.localStorage.removeItem("nogits:pubkey");
  }, []);

  const signEvent = useCallback(async (event: UnsignedEvent): Promise<NostrEvent> => {
    if (!window.nostr) throw new Error("No NIP-07 extension found (e.g. Alby, nos2x)");
    return window.nostr.signEvent(event);
  }, []);

  const npub = useMemo(() => (pubkey ? nip19.npubEncode(pubkey) : null), [pubkey]);

  return (
    <AuthContext.Provider value={{ pubkey, npub, hasExtension, loading, login, logout, signEvent }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
