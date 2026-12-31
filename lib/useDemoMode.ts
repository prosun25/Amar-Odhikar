"use client";
import { useEffect, useState } from "react";

export function useDemoMode() {
  const [demo, setDemo] = useState(false);
  useEffect(() => {
    fetch("/api/config", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setDemo(d.demoMode === true))
      .catch(() => {});
  }, []);
  return demo;
}
