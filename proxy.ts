
import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";
import { isDemoMode } from "@/lib/env";

// Hanya halaman /scan/[id] dengan format UUID
// yang diperbolehkan diakses tanpa login.
const PUBLIC_SCAN_PATH =
  /^\/scan\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/?$/i;

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Public Asset Scanner:
  // GET dan HEAD tidak memerlukan login.
  const isPublicScan =
    (request.method === "GET" ||
      request.method === "HEAD") &&
    PUBLIC_SCAN_PATH.test(pathname);

  if (isPublicScan) {
    return NextResponse.next();
  }

  // Pertahankan mode demo yang sudah ada.
  if (isDemoMode()) {
    return NextResponse.next();
  }

  // Semua route lainnya tetap melewati
  // autentikasi dan session management.
  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
