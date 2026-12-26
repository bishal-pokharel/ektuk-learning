"use client"; // useParams works only in the browser part of React

import { useParams } from "next/navigation";
import { NotFoundMessage } from "@/components/not-found-message";

// For a wrong lesson or story inside a school. The button goes back to the school.
export default function NotFound() {
  const { school } = useParams<{ school: string }>();
  return (
    <main>
      <NotFoundMessage home={`/${school}`} />
    </main>
  );
}