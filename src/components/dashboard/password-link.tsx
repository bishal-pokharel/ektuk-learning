"use client";

import { useState } from "react";

// Shows a password link once, with a Copy button.
export function PasswordLink({ name, link }: { name: string; link: string }) {
  const [copied, setCopied] = useState(false);
  // The server gives /set-password/abc. Here we add the start: http://localhost:3000 or the live site.
  const address = typeof window === "undefined" ? link : window.location.origin + link;

  async function copy() {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
    } catch {
      // Copying is blocked in this browser. The link can still be selected by hand.
    }
  }

  return (
    <div role="status" className="rounded-lg border border-green-700 bg-green-50 p-4">
      <p className="font-bold text-green-900">Send this link to {name}</p>
      <p className="mt-1">
        They will choose their own password. It works once, for 3 days. Send it only to {name}, and
        copy it now, because it will not be shown again.
      </p>
      <p className="mt-3 break-all rounded border border-green-700 bg-white p-3 select-all">
        {address}
      </p>
      <button
        type="button"
        onClick={copy}
        className="mt-3 min-h-11 rounded-lg bg-green-800 px-5 font-bold text-white"
      >
        {copied ? "Copied" : "Copy link"}
      </button>
    </div>
  );
}