"use client";

import { createContext, useContext } from "react";

export type ExpandableCardContextValue = {
  isOpen: boolean;
};

export const ExpandableCardContext =
  createContext<ExpandableCardContextValue | null>(null);

export function useExpandableCard() {
  const context = useContext(ExpandableCardContext);
  if (!context) {
    throw new Error(
      "ExpandableCardHeader/ExpandableCardBody must be used inside an ExpandableLayout",
    );
  }
  return context;
}
