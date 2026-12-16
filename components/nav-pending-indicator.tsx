
"use client";

import { useLinkStatus } from "next/link";
import { LoaderCircle } from "lucide-react";

export function NavPendingIndicator() {
  const { pending } = useLinkStatus();

  if (!pending) return null;

  return (
    <LoaderCircle
      size={14}
      className="af-spin"
      aria-label="Loading menu"
    />
  );
}
