"use client";

import { useState } from "react";
import { MAX_LINKS } from "@/chapters/lists";
import { Field } from "@/components/form";

type Link = { title: string; url: string };
type Props = { saved: Link[]; onChange: () => void };

// A list of related pages. The teacher can add and remove rows.
export function LinksEditor({ saved, onChange }: Props) {
  // Each row gets its own number as a key. With the place in the list as key, removing row 1
  // would make React mix up the rows after it.
  const [rows, setRows] = useState(() => saved.map((link, i) => ({ ...link, key: i })));

  function change(key: number, values: Partial<Link>) {
    setRows(rows.map((row) => (row.key === key ? { ...row, ...values } : row)));
  }

  function add() {
    const key = Math.max(-1, ...rows.map((row) => row.key)) + 1;
    setRows([...rows, { title: "", url: "", key }]);
  }

  function remove(key: number) {
    setRows(rows.filter((row) => row.key !== key));
    onChange(); // removing is not typing, so the form can't notice it by itself
  }

  return (
    <div className="space-y-4">
      {rows.map((row, i) => (
        <div
          key={row.key}
          role="group"
          aria-label={`Link ${i + 1}`}
          className="grid gap-x-5 gap-y-3 rounded-lg border border-slate-300 p-4 sm:grid-cols-2"
        >
          <Field
            label="Name"
            name="linkTitle"
            value={row.title}
            onChange={(event) => change(row.key, { title: event.target.value })}
            placeholder="Volcano video"
            maxLength={100}
            required={false}
          />
          <Field
            label="Link"
            name="linkUrl"
            value={row.url}
            onChange={(event) => change(row.key, { url: event.target.value })}
            placeholder="https://"
            inputMode="url"
            autoCapitalize="none"
            maxLength={1000}
            required={false}
          />
          <button
            type="button"
            onClick={() => remove(row.key)}
            aria-label={`Remove link ${i + 1}`}
            className="min-h-11 justify-self-start text-brand underline"
          >
            Remove
          </button>
        </div>
      ))}

      {rows.length < MAX_LINKS && (
        <button
          type="button"
          onClick={add}
          className="min-h-12 rounded-lg border border-brand px-5 font-bold text-brand"
        >
          Add a link
        </button>
      )}
    </div>
  );
}