"use client";
import { QRCodeSVG } from "qrcode.react";

export function AssetQr({ value, label, size = 190 }: { value: string; label: string; size?: number }) {
  return <div className="real-qr"><QRCodeSVG value={value} size={size} level="H" marginSize={2} /><b>{label}</b></div>;
}
