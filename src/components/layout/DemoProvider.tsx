"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { DemoEmailMessage } from "@/lib/domain/types";
import { demoRepo } from "@/lib/repo/demo-repo";

interface DemoContextValue {
  offline: boolean;
  simulatedOffline: boolean;
  setSimulatedOffline: (val: boolean) => void;
  inboxOpen: boolean;
  setInboxOpen: (open: boolean) => void;
  creditsOpen: boolean;
  setCreditsOpen: (open: boolean) => void;
  emails: DemoEmailMessage[];
  refreshEmails: () => Promise<void>;
  toast: string | null;
  notify: (msg: string) => void;
  resetAllDemoData: () => Promise<void>;
  reducedMotion: boolean;
  storeTick: number;
}

const DemoContext = createContext<DemoContextValue | null>(null);

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [browserOffline, setBrowserOffline] = useState(false);
  const [simulatedOffline, setSimOfflineState] = useState(false);
  const [inboxOpen, setInboxOpen] = useState(false);
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [emails, setEmails] = useState<DemoEmailMessage[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [storeTick, setStoreTick] = useState(0);

  const refreshEmails = useCallback(async () => {
    const list = await demoRepo.listDemoEmails();
    setEmails(list);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setBrowserOffline(!navigator.onLine);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    const onOnline = () => setBrowserOffline(false);
    const onOffline = () => setBrowserOffline(true);
    const onStore = () => {
      setStoreTick((t) => t + 1);
      void refreshEmails();
    };

    mq.addEventListener("change", onMq);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    window.addEventListener("veyra:demo-store-updated", onStore);
    void refreshEmails();

    return () => {
      mq.removeEventListener("change", onMq);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("veyra:demo-store-updated", onStore);
    };
  }, [refreshEmails]);

  const setSimulatedOffline = useCallback((val: boolean) => {
    setSimOfflineState(val);
    demoRepo.setSimulateOffline(val);
  }, []);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3600);
  }, []);

  const resetAllDemoData = useCallback(async () => {
    await demoRepo.resetDemoData();
    setStoreTick((t) => t + 1);
    await refreshEmails();
    notify("Synthetic demo data reset to initial seed state.");
  }, [refreshEmails, notify]);

  return (
    <DemoContext.Provider
      value={{
        offline: browserOffline || simulatedOffline,
        simulatedOffline,
        setSimulatedOffline,
        inboxOpen,
        setInboxOpen,
        creditsOpen,
        setCreditsOpen,
        emails,
        refreshEmails,
        toast,
        notify,
        resetAllDemoData,
        reducedMotion,
        storeTick,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-[60] max-w-sm rounded-[2px] border border-[#C9A96B]/45 bg-[#13232B] px-5 py-3 text-sm text-[#F4EFE3] shadow-2xl"
        >
          {toast}
        </div>
      )}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
}
