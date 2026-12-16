
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);

  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");

  const next =
    url.searchParams.get("next") || "/dashboard";

  const safeNext =
    next.startsWith("/") &&
    !next.startsWith("//") &&
    !next.startsWith("/\\") &&
    !next.includes("\\")
      ? next
      : "/dashboard";

  const supabase = await createClient();

  // Recovery menggunakan token hash.
  if (tokenHash && type === "recovery") {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: "recovery",
    });

    if (error) {
      console.error(
        "[AssetFlow] Recovery verification failed:",
        error.message
      );

      return NextResponse.redirect(
        new URL("/login?authError=1", url.origin)
      );
    }

    return NextResponse.redirect(
      new URL("/auth/update-password", url.origin)
    );
  }

  // Flow PKCE untuk autentikasi lainnya.
  if (code) {
    const { error } =
      await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      console.error(
        "[AssetFlow] Code exchange failed:",
        error.message
      );

      return NextResponse.redirect(
        new URL("/login?authError=1", url.origin)
      );
    }

    return NextResponse.redirect(
      new URL(safeNext, url.origin)
    );
  }

  console.error(
    "[AssetFlow] Callback credentials missing"
  );

  return NextResponse.redirect(
    new URL("/login?authError=1", url.origin)
  );
}
