"use client";

import React, { useRef } from "react";
import { Provider } from "react-redux";
import { makeStore, type AppStore } from "@/store";

/**
 * Client-side Redux Provider holding the per-session store instance.
 * Preserves SSR compatibility inside the Server Component root layout.
 */
export function ReduxProvider({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  const storeRef = useRef<AppStore>();
  if (!storeRef.current) {
    storeRef.current = makeStore();
  }

  return <Provider store={storeRef.current}>{children}</Provider>;
}

