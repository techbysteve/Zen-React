import { DEFAULT_MIN_PASSWORD_LENGTH } from "@convex-dev/auth/methods/email-password";
import {
  useCompletePasswordRecovery,
  useCompleteSignUpWithEmailPassword,
  useSignInWithEmailPassword,
  useSignUpWithEmailPassword,
  useStartPasswordRecovery,
} from "@convex-dev/auth/methods/email-password/react";
import { useOauth, useSignInWithGoogle } from "@convex-dev/auth/methods/google/react";
import { useState, type FormEvent } from "react";
import { FcGoogle } from "react-icons/fc";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../../../convex/_generated/api";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { emailMessage, googleMessage } from "./messages";

const titles = {
  login: "Sign in",
  signup: "Create an account",
  forgot: "Forgot password?",
  validate: "Verify your email",
  reset: "Set a new password",
};
type Mode = keyof typeof titles;
const linkStyle = "font-bold text-rust underline underline-offset-4";

function PasswordField({ current = false }: { current?: boolean }) {
  return (
    <label className="grid gap-2 font-semibold">
      {current ? "Password" : "New password"}
      <Input
        name="password"
        type="password"
        autoComplete={current ? "current-password" : "new-password"}
        minLength={current ? undefined : DEFAULT_MIN_PASSWORD_LENGTH}
        required
      />
      {!current && (
        <span className="text-sm font-normal">Use at least {DEFAULT_MIN_PASSWORD_LENGTH} characters.</span>
      )}
    </label>
  );
}

function Credentials({ mode }: { mode: "login" | "signup" | "forgot" }) {
  const login = useSignInWithEmailPassword(api.auth);
  const signup = useSignUpWithEmailPassword(api.auth);
  const recovery = useStartPasswordRecovery(api.auth);
  const google = useSignInWithGoogle(api.auth);
  const { flowError } = useOauth();
  const [startingGoogle, setStartingGoogle] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState("");
  const forgot = mode === "forgot";
  const pending = login.pending || signup.pending || recovery.pending || startingGoogle;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const email = String(fields.get("email")).trim();
    const password = String(fields.get("password"));
    setError(null);
    if (forgot) {
      const result = await recovery.startPasswordRecovery({ email });
      if (result.success) setSentTo(result.sentTo);
      else setError(emailMessage(result.userError));
    } else if (mode === "signup") {
      const result = await signup.signUp({ email, password });
      if (result.success) setSentTo(email);
      else setError(emailMessage(result.userError));
    } else {
      const result = await login.signIn({ email, password });
      if (result.status === "error") setError(emailMessage(result.userError));
    }
  }

  async function startGoogle() {
    setError(null);
    setStartingGoogle(true);
    const result = await google.signIn();
    setStartingGoogle(false);
    if (result.status === "error") setError("Couldn’t start Google sign-in. Please try again.");
  }

  if (sentTo) {
    return (
      <div className="space-y-4">
        <p role="status" className="wrap-anywhere">
          Check <strong>{sentTo}</strong> for a {forgot ? "password reset" : "verification"} link.
          Open the latest link in this browser{forgot ? " within 10 minutes" : ""}.
        </p>
        <Button variant="outline" onClick={() => setSentTo("")}>Try another email or resend</Button>
      </div>
    );
  }

  const message = error ?? (!forgot && flowError ? googleMessage(flowError) : null);
  return (
    <>
      {forgot ? (
        <p>Enter the email you used to register. We’ll send you a password reset link.</p>
      ) : (
        <>
          <Button variant="outline" className="w-full" disabled={pending} onClick={startGoogle}>
            <FcGoogle aria-hidden size={20} /> Continue with Google
          </Button>
          <div className="flex items-center gap-4 text-sm text-ink/70">
            <hr className="grow border-ink/20" /> or use email <hr className="grow border-ink/20" />
          </div>
        </>
      )}
      <form onSubmit={submit}>
        <fieldset disabled={pending} className="grid gap-5">
          <label className="grid gap-2 font-semibold">
            Email
            <Input type="email" name="email" autoComplete="username" required />
          </label>
          {!forgot && <PasswordField current={mode === "login"} />}
          {mode === "login" && <Link className={linkStyle} to="/forgot-password">Forgot password?</Link>}
          {message && <p role="alert" className="text-rust">{message}</p>}
          <Button type="submit">{pending ? "Please wait…" : forgot ? "Send reset link" : titles[mode]}</Button>
        </fieldset>
      </form>
    </>
  );
}

function LinkError({ message, signup = false }: { message: string; signup?: boolean }) {
  return (
    <>
      <p role="alert" className="text-rust">{message}</p>
      <Button asChild>
        <Link to={signup ? "/signup" : "/forgot-password"}>Request a new link</Link>
      </Button>
    </>
  );
}

function ValidateEmail({ emailCode }: { emailCode: string }) {
  const state = useCompleteSignUpWithEmailPassword(api.auth, { emailCode });
  if (state.status === "error") return <LinkError signup message={emailMessage(state.userError)} />;
  return <p role="status">Verifying your email…</p>;
}

function ResetPassword({ emailCode }: { emailCode: string }) {
  const state = useCompletePasswordRecovery(api.auth, { emailCode });
  const [error, setError] = useState("");
  if (state.status === "error") return <LinkError message={emailMessage(state.userError)} />;
  if (state.status !== "ready") return <p role="status">Checking your reset link…</p>;

  return (
    <form
      className="grid gap-5"
      onSubmit={async (event) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        setError("");
        const result = await state.completePasswordRecovery({ newPassword: String(fields.get("password")) });
        if (result.status === "error") setError(emailMessage(result.userError));
      }}
    >
      <PasswordField />
      {error && <p role="alert" className="text-rust">{error}</p>}
      <Button disabled={state.pending}>{state.pending ? "Saving…" : "Save password and sign in"}</Button>
    </form>
  );
}

export default function AccountPage({ mode }: { mode: Mode }) {
  const [params] = useSearchParams();
  const emailCode = params.get("code");
  return (
    <section className="mx-auto max-w-md space-y-6 px-6 py-12 sm:py-16">
      <h1 className="text-4xl font-extrabold tracking-tight">{titles[mode]}</h1>
      {mode === "validate" || mode === "reset" ? (
        !emailCode ? <LinkError signup={mode === "validate"} message="This link is incomplete." />
          : mode === "validate" ? <ValidateEmail emailCode={emailCode} />
          : <ResetPassword emailCode={emailCode} />
      ) : (
        <Credentials mode={mode} />
      )}
      <p className="border-t border-ink/15 pt-5 text-center">
        {mode === "login" ? (
          <>New to Zen? <Link className={linkStyle} to="/signup">Sign up</Link></>
        ) : (
          <Link className={linkStyle} to="/login">Back to sign in</Link>
        )}
      </p>
    </section>
  );
}
