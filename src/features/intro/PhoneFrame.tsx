import type { ReactNode } from "react";

export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <main className="@container bg-bg-base relative mx-auto h-dvh w-[min(100vw,calc(100dvh*0.5625))] overflow-hidden select-none">
      {children}
    </main>
  );
}
