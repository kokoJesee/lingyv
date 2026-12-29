"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { accountClient, type AccountClient, type AccountSession } from "@/lib/account-client";
import { LingyvUniverse } from "./lingyv-universe";

type AccountShellProps = {
  liveEnabled?: boolean;
  client?: AccountClient;
};

/** A missing account service leaves a usable, explicitly labelled local rainbow journal demo. */
export function AccountShell({ liveEnabled = true, client = accountClient }: AccountShellProps) {
  const [session, setSession] = useState<AccountSession>({ user: null });
  const [status, setStatus] = useState<"loading" | "available" | "unavailable" | "disabled">(
    liveEnabled ? "loading" : "disabled",
  );
  const request = useRef<AbortController | null>(null);

  const refreshAccount = useCallback(async () => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setStatus("loading");
    let timedOut = false;
    const timeout = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 12000);
    try {
      const next = await client.me(controller.signal);
      if (request.current !== controller || controller.signal.aborted) return;
      setSession(next);
      setStatus("available");
    } catch {
      if (request.current !== controller || (controller.signal.aborted && !timedOut)) return;
      setSession({ user: null });
      setStatus("unavailable");
    } finally {
      window.clearTimeout(timeout);
      if (request.current === controller) request.current = null;
    }
  }, [client]);

  useEffect(() => {
    if (liveEnabled) {
      void refreshAccount();
    } else {
      setSession({ user: null });
      setStatus("disabled");
    }
    return () => {
      request.current?.abort();
      request.current = null;
    };
  }, [liveEnabled, refreshAccount]);

  const connected = liveEnabled && status === "available";

  // Changing connection mode or user remounts the workspace: no previous account's
  // drafts, cards, or pending request state can carry into the next account.
  return (
    <LingyvUniverse
      key={`${connected ? "connected" : "local-demo"}:${session.user?.id ?? "guest"}`}
      productEnabled={liveEnabled}
      accountStatus={status}
      accountSession={session}
      accountApi={client}
      onAccountSessionChange={(next) => {
        setSession(next);
        setStatus("available");
      }}
      onRefreshAccount={() => void refreshAccount()}
    />
  );
}
