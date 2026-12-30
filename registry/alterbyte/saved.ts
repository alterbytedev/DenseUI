"use client";
import { useCallback, useSyncExternalStore } from "react";

// A choice kept in localStorage. When storage is blocked it lives in memory, until reload.
const memory = new Map<string, string>();
const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange); // changes made in other tabs
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

function read<T extends string>(key: string, allowed: readonly T[]): T | null {
  const kept = memory.get(key);
  if (kept !== undefined) return kept as T;
  try {
    const saved = localStorage.getItem(key) as T | null;
    return saved && allowed.includes(saved) ? saved : null;
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
    memory.delete(key);
  } catch {
    memory.set(key, value);
  }
  listeners.forEach((notify) => notify());
}

/** The server renders `fallback`; the saved choice applies once the page is in the browser. */
export function useSaved<T extends string>(key: string, allowed: readonly T[], fallback: T) {
  const value = useSyncExternalStore(subscribe, () => read(key, allowed) ?? fallback, () => fallback);
  const save = useCallback((next: T) => write(key, next), [key]);
  return [value, save] as const;
}
