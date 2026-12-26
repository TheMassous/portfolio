"use client";

import { useEffect, useSyncExternalStore } from "react";
import { defaultLocale, locales, pageTitle, type Locale } from "@/content/portfolio";

/** A tiny shared store, so any section of the page can read or change the language. */
const KEY = "locale";
const listeners = new Set<() => void>();
let current: Locale | undefined;

function read(): Locale {
  if (!current) {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(KEY);
    } catch {
      // Storage can be blocked: fall back to the default language.
    }
    current = locales.find((l) => l === saved) ?? defaultLocale;
  }
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setLocale(locale: Locale) {
  current = locale;
  try {
    localStorage.setItem(KEY, locale);
  } catch {
    // The choice still applies to this visit.
  }
  listeners.forEach((listener) => listener());
}

export function useLocale(): Locale {
  const locale = useSyncExternalStore(subscribe, read, () => defaultLocale);
  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = pageTitle[locale];
  }, [locale]);
  return locale;
}
