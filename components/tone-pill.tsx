import { titleCase } from "@/lib/utils";
export function TonePill({label,tone="neutral"}:{label:string;tone?:"success"|"info"|"warning"|"danger"|"neutral"}){return <span className={`status-pill ${tone}`}>{titleCase(label)}</span>;}
