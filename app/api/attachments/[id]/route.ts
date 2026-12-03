import { NextResponse } from "next/server";
import { requireTenantProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isDemoMode } from "@/lib/env";
import { demoAttachmentLookup } from "@/lib/demo";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireTenantProfile();
  const { id } = await params;

  if (isDemoMode()) {
    const attachment = demoAttachmentLookup.find((item) => item.id === id);
    if (!attachment) return NextResponse.json({ error: "Attachment not found" }, { status: 404 });
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${attachment.file_name}</title><style>body{font-family:Inter,Arial,sans-serif;background:#f6f8fc;color:#101828;padding:48px}main{max-width:720px;margin:auto;background:white;border:1px solid #e7ebf3;border-radius:24px;padding:36px;box-shadow:0 24px 70px rgba(15,23,42,.08)}span{color:#3467f6;font-weight:700;text-transform:uppercase;letter-spacing:.08em;font-size:12px}h1{margin:10px 0 12px}p{color:#667085;line-height:1.7}.meta{margin-top:24px;padding:18px;background:#f8faff;border-radius:16px}.meta b{display:block;margin-bottom:6px}</style></head><body><main><span>AssetFlow demo document</span><h1>${attachment.file_name}</h1><p>This is a safe training placeholder for the internal training workspace. In production, the same link is generated as a short-lived signed URL from private Supabase Storage.</p><div class="meta"><b>Document metadata</b><p>MIME: ${attachment.mime_type ?? "file"}<br>Size: ${attachment.size_bytes ? Math.ceil(attachment.size_bytes / 1024) + " KB" : "—"}<br>Storage path: ${attachment.storage_path}</p></div></main></body></html>`;
    return new NextResponse(html, { headers: { "content-type": "text/html; charset=utf-8" } });
  }

  const s = await createClient();
  const { data, error } = await s.from("asset_attachments").select("storage_path").eq("id", id).single();
  if (error || !data) return NextResponse.json({ error: "Attachment not found" }, { status: 404 });
  const { data: signed, error: signError } = await s.storage.from("asset-files").createSignedUrl(data.storage_path, 60);
  if (signError || !signed) return NextResponse.json({ error: "Unable to sign attachment" }, { status: 500 });
  return NextResponse.redirect(signed.signedUrl);
}
