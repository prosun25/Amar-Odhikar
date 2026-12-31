"use client";
import { createContext, useContext, useEffect, useState } from "react";

type A11y = {
  scale: number;
  setScale: (n: number) => void;
  contrast: boolean;
  setContrast: (b: boolean) => void;
};

const Ctx = createContext<A11y>({ scale: 100, setScale: () => {}, contrast: false, setContrast: () => {} });

export function A11yProvider({ children }: { children: React.ReactNode }) {
  const [scale, setScale] = useState(100);
  const [contrast, setContrast] = useState(false);

  useEffect(() => {
    const s = Number(localStorage.getItem("ao_scale") || 100);
    setScale(s);
    setContrast(localStorage.getItem("ao_hc") === "1");
  }, []);

  useEffect(() => {
    document.documentElement.style.fontSize = `${scale}%`;
    localStorage.setItem("ao_scale", String(scale));
  }, [scale]);

  useEffect(() => {
    document.documentElement.classList.toggle("hc", contrast);
    localStorage.setItem("ao_hc", contrast ? "1" : "0");
  }, [contrast]);

  return <Ctx.Provider value={{ scale, setScale, contrast, setContrast }}>{children}</Ctx.Provider>;
}

export const useA11y = () => useContext(Ctx);
