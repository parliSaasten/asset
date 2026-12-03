import type { AppRole, AssetStatus, Priority } from "@/lib/types";
export const cn = (...values: Array<string | false | null | undefined>) => values.filter(Boolean).join(" ");
export function formatCurrency(value: number | null | undefined) { if (value == null) return "—"; return new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(value); }
export function formatDate(value: string | null | undefined, options?: Intl.DateTimeFormatOptions) { if (!value) return "—"; return new Intl.DateTimeFormat("id-ID",options ?? {day:"2-digit",month:"short",year:"numeric"}).format(new Date(value)); }
export function titleCase(value: string) { return value.replaceAll("_"," ").replace(/\b\w/g,(m)=>m.toUpperCase()); }
export function roleLabel(role: AppRole) { if(role==="super_admin")return "Super Admin"; if(role==="asset_admin")return "Asset Admin"; return "Employee"; }
export function canManage(role: AppRole) { return role === "super_admin" || role === "asset_admin"; }
export function statusTone(status: AssetStatus) { return {available:"success",assigned:"info",maintenance:"warning",retired:"neutral",lost:"danger"}[status]; }

export function priorityTone(
  priority: string
): "success" | "info" | "warning" | "neutral" | "danger" {
  switch (priority.toLowerCase()) {
    case "critical":
      return "danger";

    case "high":
      return "warning";

    case "medium":
      return "info";

    case "low":
      return "neutral";

    default:
      return "neutral";
  }
}

export function slugify(value:string){return value.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"").slice(0,48);}
export function csvEscape(value: unknown){ const s=String(value ?? ""); return /[",\n]/.test(s) ? `"${s.replaceAll('"','""')}"` : s; }
