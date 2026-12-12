import { setupEmailPassword } from "@convex-dev/auth/methods/email-password/server";
import { setupGoogle } from "@convex-dev/auth/methods/google/server";
import { setupConvexAuth } from "@convex-dev/auth/server";
import { components, internal } from "./_generated/api";
import { env } from "./_generated/server";

const site = env.SITE_URL ?? "http://localhost:5173";
const auth = setupConvexAuth({ component: components.auth });
export const { signOut, refreshSession, isAuthenticated } = auth;

export const { startSignInWithGoogle, completeSignInWithGoogle } = setupGoogle(auth, {
  component: components.authGoogle,
  allowedRedirectOrigins: [site],
}).attachUserCallbacks({ createUser: internal.users.createUser });

export const {
  signUpWithEmailPassword,
  completeSignUpWithEmailPassword,
  signInWithEmailPassword,
  startPasswordRecovery,
  checkPasswordRecovery,
  completePasswordRecovery,
} = setupEmailPassword(auth, {
  component: components.authEmail,
  passwordComponent: components.authPassword,
  emailSender: {
    kind: "resend",
    sendEmail: components.resend.lib.sendEmail,
    apiKey: env.RESEND_API_KEY,
    from: `Zen <${env.SENDER_EMAIL}>`,
  },
  urls: {
    signUp: `${site}/validate-email`,
    recovery: `${site}/reset-password`,
    // Required by the method even though Zen doesn't export change-email mutations.
    changeEmail: `${site}/confirm-email-change`,
  },
}).attachUserCallbacks({ createUser: internal.users.createUser });
