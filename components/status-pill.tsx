import type { AssetStatus } from "@/lib/types";
import { statusTone, titleCase } from "@/lib/utils";

export function StatusPill({ status }: { status: AssetStatus }) {
  return <span className={`status-pill ${statusTone(status)}`}>{titleCase(status)}</span>;
}
