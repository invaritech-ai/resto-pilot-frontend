"use client";

import { useEffect } from "react";

import { Toaster } from "../components/ui/sonner";
import { readyAndExpand } from "../lib/telegram";

export default function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    readyAndExpand();
  }, []);

  return (
    <>
      {children}
      <Toaster />
    </>
  );
}

