"use client";

import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      position="top-center"
      richColors
      closeButton
      toastOptions={{
        classNames: {
          toast:
            "rounded-2xl border border-zinc-200 bg-white text-zinc-900 shadow-lg dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50",
          title: "text-sm font-semibold",
          description: "text-sm text-zinc-600 dark:text-zinc-300",
          actionButton:
            "rounded-xl bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900",
          cancelButton:
            "rounded-xl bg-zinc-100 text-zinc-900 dark:bg-zinc-900 dark:text-zinc-50",
        },
      }}
    />
  );
}

