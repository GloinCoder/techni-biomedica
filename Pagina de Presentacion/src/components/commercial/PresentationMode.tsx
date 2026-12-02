"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type PresentationContextValue = {
  presentationMode: boolean;
  enterPresentation: () => void;
  exitPresentation: () => void;
};

const PresentationContext = createContext<PresentationContextValue | null>(
  null,
);

export function PresentationModeProvider({ children }: { children: ReactNode }) {
  const [presentationMode, setPresentationMode] = useState(false);

  const enterPresentation = useCallback(() => setPresentationMode(true), []);
  const exitPresentation = useCallback(() => setPresentationMode(false), []);

  const value = useMemo(
    () => ({ presentationMode, enterPresentation, exitPresentation }),
    [presentationMode, enterPresentation, exitPresentation],
  );

  return (
    <PresentationContext.Provider value={value}>
      {children}
    </PresentationContext.Provider>
  );
}

export function usePresentationMode() {
  const ctx = useContext(PresentationContext);
  if (!ctx) {
    throw new Error("usePresentationMode debe usarse dentro del shell comercial.");
  }
  return ctx;
}
