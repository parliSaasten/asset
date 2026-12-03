import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth";
import { isDemoMode } from "@/lib/env";
import { LoginForm } from "@/components/login-form";
import { Box, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string,string|string[]|undefined>> }) {
  const current = await getSessionProfile();
  if (current) redirect("/dashboard");
  const demo = isDemoMode();
  const params = await searchParams;
  const allowSignup = !demo && process.env.ASSETFLOW_ALLOW_SELF_SIGNUP === "true";

  return (
    <main className="login-page">
      <div className="login-orb login-orb-a" />
      <div className="login-orb login-orb-b" />
      <section className="login-showcase">
        <div className="brand brand-large"><span className="brand-mark"><Box size={23} /></span><span>AssetFlow</span></div>
        <div className="login-copy">
          <span className="eyebrow"><Sparkles size={14} /> Internal Asset Management</span>
          <h1>Aset kantor.<br /><span className="gradient-text">Tercatat & terjaga.</span></h1>
          <p>Inventaris kantor, peminjaman karyawan, pengembalian, dan maintenance dalam satu sistem IT internal.</p>
          <div className="login-proof">
            <span><CheckCircle2 size={17} /> Traceable lifecycle</span>
            <span><ShieldCheck size={17} /> Role-based access</span>
          </div>
        </div>
        <div className="floating-preview">
          <div className="preview-head"><span>Asset health</span><span className="live-dot">Live</span></div>
          <div className="preview-bars">
            <div><span>Assigned</span><i style={{ width: "78%" }} /></div>
            <div><span>Available</span><i style={{ width: "42%" }} /></div>
            <div><span>Maintenance</span><i style={{ width: "18%" }} /></div>
          </div>
        </div>
      </section>
      <section className="login-panel">
        <div className="login-card">
          <div className="mobile-brand brand"><span className="brand-mark"><Box size={20} /></span><span>AssetFlow</span></div>
          <span className="eyebrow">Secure workspace</span>
          <h2>Welcome back 👋</h2>
          <p>Masuk untuk mengelola aset perusahaan.</p>
          {params.checkEmail && <div className="banner success">Check your email to verify the account.</div>}
          {params.resetSent && <div className="banner success">If the account exists, a reset email has been sent.</div>}
          {params.authError && <div className="banner warning">Authentication link is invalid or expired.</div>}
          <LoginForm demo={demo} />
          {!demo && <div className="auth-links"><a href="/forgot-password">Forgot password?</a>{allowSignup && <a href="/signup">Create account</a>}</div>}
          <div className="security-note"><ShieldCheck size={16} /> Session diproses server-side melalui secure cookies.</div>
        </div>
      </section>
    </main>
  );
}
