
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updatePasswordAction } from "@/app/actions";

export default async function UpdatePasswordPage({
  searchParams,
}: {
  searchParams: Promise<{
    authError?: string;
  }>;
}) {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login?authError=1");
  }

  const query = await searchParams;

  return (
    <main className="simple-auth-page">
      <div className="simple-auth-card">
        <span className="eyebrow">Security</span>

        <h1>Choose a new password</h1>

        <p>
          Your recovery session is active.
          Set a strong replacement password.
        </p>

        {query.authError && (
          <div className="banner warning" role="alert">
            Unable to update your password.
            Please check the password requirements
            and try again.
          </div>
        )}

        <form
          action={updatePasswordAction}
          className="compact-form"
        >
          <label>
            New password
            <input
              name="password"
              type="password"
              required
              minLength={10}
              autoComplete="new-password"
            />
          </label>

          <small className="password-hint">
            Minimum 10 characters with uppercase,
            lowercase, and number.
          </small>

          <button
            type="submit"
            className="button button-primary"
          >
            Update password
          </button>
        </form>
      </div>
    </main>
  );
}
