
"use client";

import { useFormStatus } from "react-dom";
import { LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";

type SubmitButtonProps = {
  children: ReactNode;
  pendingText?: string;
  className?: string;
  disabled?: boolean;
};

export function SubmitButton({
  children,
  pendingText = "Processing...",
  className = "button button-primary",
  disabled = false,
}: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      className={className}
      disabled={pending || disabled}
      aria-busy={pending}
    >
      {pending && (
        <LoaderCircle
          size={16}
          className="af-spin"
          aria-hidden="true"
        />
      )}

      <span>
        {pending ? pendingText : children}
      </span>
    </button>
  );
}
