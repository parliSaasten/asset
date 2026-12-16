"use client";

import { useActionState, useEffect } from "react";
import { loginAction, type AuthState } from "@/app/actions";
import { useActionToast } from "@/components/action-toast";
import { ArrowRight, LockKeyhole, Mail } from "lucide-react";
import { motion } from "motion/react";

const initialState: AuthState = {};

export function LoginForm({ demo }: { demo: boolean }) {
  const [state, action, pending] = useActionState(loginAction, initialState);
  const { notify } = useActionToast();

  useEffect(() => {
    if (state.error) {
      notify({
        type: "error",
        title: "Gagal Masuk",
        message: state.error,
      });
    }
  }, [state, notify]);

  return (
    <form action={action} className="auth-form">
      {demo && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="demo-box">
          <b>Preview login</b>
          <span>admin@assetflow.local</span>
          <span>Demo123!</span>
        </motion.div>
      )}
      <label className="field-label">Email</label>
      <div className="input-icon"><Mail size={17} /><input name="email" type="email" defaultValue={demo ? "admin@assetflow.local" : ""} placeholder="name@company.com" autoComplete="email" required /></div>
      <label className="field-label">Password</label>
      <div className="input-icon"><LockKeyhole size={17} /><input name="password" type="password" defaultValue={demo ? "Demo123!" : ""} placeholder="••••••••••" autoComplete="current-password" minLength={6} required /></div>
      {state.error && <div className="form-error">{state.error}</div>}
      <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} className="button button-primary button-large" disabled={pending}>
        {pending ? "Signing in..." : "Sign in"}<ArrowRight size={18} />
      </motion.button>
    </form>
  );
}
