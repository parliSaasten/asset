
"use client";

import { useFormStatus } from "react-dom";
import { LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";

type ActionSubmitButtonProps = {
  children: ReactNode;
  pendingText?: string;
  className?: string;
  disabled?: boolean;
};

export function ActionSubmitButton({
  children,
  pendingText = "Memproses...",
  className = "button button-primary",
  disabled = false,
}: ActionSubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      className={className}
      disabled={pending || disabled}
      aria-busy={pending}
    >
      {pending ? (
        <>
          <LoaderCircle
            size={16}
            className="af-action-spinner"
            aria-hidden="true"
          />
          <span>{pendingText}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
