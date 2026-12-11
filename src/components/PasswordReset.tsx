import { Link, useNavigate } from "react-router";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Plane } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";

function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="bg-hero flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2 font-semibold">
          <Plane className="h-5 w-5 text-primary" /> Flight Price Notifier
        </Link>
        <div className="space-y-4 rounded-2xl border bg-card p-6">
          <h1 className="text-xl font-semibold">{title}</h1>
          {children}
        </div>
      </div>
    </div>
  );
}

/** Step 1: ask Supabase to email a password-recovery link that lands on /reset-password. */
export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) return setError(error.message);
    setSent(true);
  }

  return (
    <AuthShell title="忘記密碼 / Reset password">
      {sent ? (
        <p className="text-sm">
          如果 <span className="font-medium">{email}</span>{" "}
          有註冊帳號，重設密碼的信已經寄出。請到信箱（也看一下垃圾郵件）點信中的連結設定新密碼。
        </p>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <p className="text-sm text-muted-foreground">
            輸入註冊時的 Email，我們會寄一封重設密碼的連結給你。
          </p>
          <label className="block space-y-1.5 text-sm">
            <span className="text-muted-foreground">Email</span>
            <input
              className="field"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? "…" : "寄送重設連結 / Send link"}
          </button>
        </form>
      )}
      <p className="text-center text-sm text-muted-foreground">
        <Link to="/signin" className="text-primary hover:underline">
          回到登入 / Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
}

/**
 * Step 2: the recovery link signs the user in (Supabase parses the token from the URL)
 * and fires PASSWORD_RECOVERY; we then let them choose a new password.
 */
export function ResetPasswordForm() {
  const navigate = useNavigate();
  const [ready, setReady] = useState<"waiting" | "ok" | "invalid">("waiting");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (active && session && (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN"))
        setReady("ok");
    });
    supabase.auth.getSession().then(({ data: s }) => {
      if (!active) return;
      if (s.session) setReady("ok");
    });
    // Give Supabase a moment to read the token from the link before calling it invalid.
    const t = setTimeout(() => active && setReady((r) => (r === "waiting" ? "invalid" : r)), 4000);
    return () => {
      active = false;
      clearTimeout(t);
      data.subscription.unsubscribe();
    };
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirm) return setError("兩次輸入的密碼不一樣 / Passwords do not match.");
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) return setError(error.message);
    navigate("/app", { replace: true });
  }

  return (
    <AuthShell title="設定新密碼 / New password">
      {ready === "waiting" && <p className="text-sm text-muted-foreground">驗證連結中…</p>}
      {ready === "invalid" && (
        <p className="text-sm">
          這個連結已失效或已使用過。請
          <Link to="/forgot-password" className="text-primary hover:underline">
            重新申請重設密碼
          </Link>
          。
        </p>
      )}
      {ready === "ok" && (
        <form onSubmit={onSubmit} className="space-y-4">
          <label className="block space-y-1.5 text-sm">
            <span className="text-muted-foreground">新密碼 / New password</span>
            <input
              className="field"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <label className="block space-y-1.5 text-sm">
            <span className="text-muted-foreground">再輸入一次 / Confirm</span>
            <input
              className="field"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </label>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? "…" : "更新密碼 / Update password"}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
