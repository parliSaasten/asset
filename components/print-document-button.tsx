"use client";
import { Printer } from "lucide-react";
export function PrintDocumentButton(){return <button type="button" className="button button-primary no-print" onClick={()=>window.print()}><Printer size={17}/> Cetak / Simpan PDF</button>;}
