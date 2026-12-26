"use client";

import { useActionState } from "react";
import { ErrorMessage } from "@/components/form";
import { newPasswordLink, setTeacherActive } from "@/teachers/actions";
import { PasswordLink } from "./password-link";

type Props = { id: string; name: string; isActive: boolean };

const buttonStyle = "min-h-11 text-brand underline disabled:opacity-60";

export function TeacherButtons({ id, name, isActive }: Props) {
  const [state, getLink, isPending] = useActionState(() => newPasswordLink(id), null);

  return (
    <div>
      <div className="flex flex-wrap gap-x-6">
        {isActive && (
          <form action={getLink}>
            {/* The name is in the label, so a screen reader doesn't read ten equal buttons. */}
            <button
              type="submit"
              disabled={isPending}
              aria-label={`New password link for ${name}`}
              className={buttonStyle}
            >
              New password link
            </button>
          </form>
        )}
        <form action={() => setTeacherActive(id, !isActive)}>
          <button
            type="submit"
            aria-label={isActive ? `Remove ${name}` : `Bring back ${name}`}
            className={buttonStyle}
          >
            {isActive ? "Remove" : "Bring back"}
          </button>
        </form>
      </div>
      {isActive && <ErrorMessage text={state?.error} />}
      {isActive && state?.link && <PasswordLink key={state.link} name={name} link={state.link} />}
    </div>
  );
}