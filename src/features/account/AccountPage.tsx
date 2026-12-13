import { DEFAULT_MIN_PASSWORD_LENGTH } from "@convex-dev/auth/methods/email-password";
import {
  useCompletePasswordRecovery,
  useCompleteSignUpWithEmailPassword,
  useSignInWithEmailPassword,
  useSignUpWithEmailPassword,
  useStartPasswordRecovery,
} from "@convex-dev/auth/methods/email-password/react";
import { useOauth, useSignInWithGoogle } from "@convex-dev/auth/methods/google/react";
import { useId, useState, type FormEvent } from "react";
import { FcGoogle } from "react-icons/fc";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../../../convex/_generated/api";
import { Button } from "../../shared/ui/button";
import { Input } from "../../shared/ui/input";
import { Loader } from "../../shared/ui/loader";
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
  const id = useId();
  return (
    <label htmlFor={id} className="grid gap-2 font-semibold">
      {current ? "Password" : "New password"}
      <Input
        id={id}
        name="password"
        type="password"
        autoComplete={current ? "current-password" : "new-password"}
        minLength={current ? undefined : DEFAULT_MIN_PASSWORD_LENGTH}
        required
      />
      {!current && <span className="text-sm font-normal">Use at least {DEFAULT_MIN_PASSWORD_LENGTH} characters.</span>}
    </label>
  );
}

function EmailField() {
  const id = useId();
  return (
    <label htmlFor={id} className="grid gap-2 font-semibold">
      Email
      <Input id={id} type="email" name="email" autoComplete="username" required />
    </label>
  );
}

function LinkSent({ email, retry, reset = false }: { email: string; retry: () => void; reset?: boolean }) {
  return (
    <div className="space-y-4">
      <p role="status" className="wrap-anywhere">
        Check <strong>{email}</strong> for a {reset ? "password reset" : "verification"} link. Open the latest link in
        this browser{reset ? " within 10 minutes" : ""}.
      </p>
      <Button variant="outline" onClick={retry}>
        Try again or use another email
      </Button>
    </div>
  );
}

function RequestReset() {
  const { startPasswordRecovery, pending } = useStartPasswordRecovery(api.auth);
  const [sentTo, setSentTo] = useState("");
  const [error, setError] = useState("");
  if (sentTo) return <LinkSent reset email={sentTo} retry={() => setSentTo("")} />;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setError("");
    const result = await startPasswordRecovery({ email: String(fields.get("email")).trim() });
    if (result.success) setSentTo(result.sentTo);
    else setError(emailMessage(result.userError));
  }

  return (
    <form onSubmit={submit}>
      <fieldset disabled={pending} className="grid gap-5">
        <p>Enter the email you used to register. We’ll send you a password reset link.</p>
        <EmailField />
        {error && (
          <p role="alert" className="text-rust">
            {error}
          </p>
        )}
        <Button type="submit" loadingLabel={pending && "Sending…"}>
          Send reset link
        </Button>
      </fieldset>
    </form>
  );
}

function Credentials({ mode }: { mode: "login" | "signup" }) {
  const login = useSignInWithEmailPassword(api.auth);
  const signup = useSignUpWithEmailPassword(api.auth);
  const google = useSignInWithGoogle(api.auth);
  const { flowError } = useOauth();
  const [startingGoogle, setStartingGoogle] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState("");
  const emailPending = login.pending || signup.pending;
  const pending = emailPending || startingGoogle;
  const message = error ?? (flowError ? googleMessage(flowError) : null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const email = String(fields.get("email")).trim();
    const password = String(fields.get("password"));
    setError(null);
    if (mode === "signup") {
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

  if (sentTo) return <LinkSent email={sentTo} retry={() => setSentTo("")} />;

  return (
    <>
      <Button
        variant="outline"
        className="w-full"
        disabled={pending}
        onClick={startGoogle}
        loadingLabel={startingGoogle && "Please wait…"}
      >
        <FcGoogle aria-hidden size={20} /> Continue with Google
      </Button>
      <div className="flex items-center gap-4 text-sm text-ink/70">
        <hr className="grow border-ink/20" /> or use email <hr className="grow border-ink/20" />
      </div>
      <form onSubmit={submit}>
        <fieldset disabled={pending} className="grid gap-5">
          <EmailField />
          <PasswordField current={mode === "login"} />
          {mode === "login" && (
            <Link className={linkStyle} to="/forgot-password">
              Forgot password?
            </Link>
          )}
          {message && (
            <p role="alert" className="text-rust">
              {message}
            </p>
          )}
          <Button type="submit" loadingLabel={emailPending && "Please wait…"}>
            {titles[mode]}
          </Button>
        </fieldset>
      </form>
    </>
  );
}

function LinkError({ message, signup = false }: { message: string; signup?: boolean }) {
  return (
    <>
      <p role="alert" className="text-rust">
        {message}
      </p>
      <Button asChild>
        <Link to={signup ? "/signup" : "/forgot-password"}>Request a new link</Link>
      </Button>
    </>
  );
}

function ValidateEmail({ emailCode }: { emailCode: string }) {
  const state = useCompleteSignUpWithEmailPassword(api.auth, { emailCode });
  if (state.status === "error") return <LinkError signup message={emailMessage(state.userError)} />;
  return <Loader className="py-6">Verifying your email…</Loader>;
}

function ResetPassword({ emailCode }: { emailCode: string }) {
  const state = useCompletePasswordRecovery(api.auth, { emailCode });
  const [error, setError] = useState("");
  if (state.status === "error") return <LinkError message={emailMessage(state.userError)} />;
  if (state.status !== "ready") return <Loader className="py-6">Checking your reset link…</Loader>;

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
      {error && (
        <p role="alert" className="text-rust">
          {error}
        </p>
      )}
      <Button loadingLabel={state.pending && "Saving…"}>Save password and sign in</Button>
    </form>
  );
}

function AccountForm({ mode }: { mode: Mode }) {
  const [params] = useSearchParams();
  const emailCode = params.get("code");
  if (mode === "forgot") return <RequestReset />;
  if (mode === "login" || mode === "signup") return <Credentials key={mode} mode={mode} />;
  if (!emailCode) return <LinkError signup={mode === "validate"} message="This link is incomplete." />;
  return mode === "validate" ? (
    <ValidateEmail key={emailCode} emailCode={emailCode} />
  ) : (
    <ResetPassword key={emailCode} emailCode={emailCode} />
  );
}

export default function AccountPage({ mode }: { mode: Mode }) {
  return (
    <section className="mx-auto max-w-md space-y-6 px-6 py-12 sm:py-16">
      <h1 className="text-4xl font-extrabold tracking-tight">{titles[mode]}</h1>
      <AccountForm mode={mode} />
      <p className="border-t border-ink/15 pt-5 text-center">
        {mode === "login" ? (
          <>
            New to Zen?{" "}
            <Link className={linkStyle} to="/signup">
              Sign up
            </Link>
          </>
        ) : (
          <Link className={linkStyle} to="/login">
            Back to sign in
          </Link>
        )}
      </p>
    </section>
  );
}
