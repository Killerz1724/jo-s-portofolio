"use client";

import React, { useSyncExternalStore } from "react";
import { ToastContainer } from "react-toastify";

function subscribeTheme(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

export default function ThemedToastContainer() {
  const isDark = useSyncExternalStore(
    subscribeTheme,
    () => document.documentElement.classList.contains("dark"),
    () => false
  );

  return <ToastContainer autoClose={false} theme={isDark ? "dark" : "light"} />;
}
