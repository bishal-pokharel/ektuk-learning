import { useSyncExternalStore } from "react";

// localStorage is a small notebook the browser keeps for our site, even after it is closed.
// It can only hold text, and some browsers block it, so every use is inside try/catch.

export function readSaved(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeSaved(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event("ektuk-saved")); // tell the page that something changed
  } catch {
    // Saving is blocked. The site still works, it only forgets after the page is closed.
  }
}

// Gives a component the saved text, and updates the component when it changes.
export function useSaved(key: string) {
  return useSyncExternalStore(
    subscribe,
    () => readSaved(key),
    () => null, // the server can't see the student's browser, so there it is "nothing yet"
  );
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange); // changed in another tab
  window.addEventListener("ektuk-saved", onChange); // changed in this tab
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("ektuk-saved", onChange);
  };
}

// Anyone can edit localStorage. This gives an object, or an empty one if the text is damaged.
export function toObject(text: string | null): Record<string, unknown> {
  try {
    const saved: unknown = JSON.parse(text ?? "{}");
    return typeof saved === "object" && saved !== null ? { ...saved } : {};
  } catch {
    return {};
  }
}