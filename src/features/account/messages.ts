import type {
  CompletePasswordRecoveryResult,
  CompletePasswordRecoveryState,
  CompleteSignUpState,
  SignInResult,
  SignUpResult,
  StartPasswordRecoveryResult,
} from "@convex-dev/auth/methods/email-password/react";
import type { OauthFlowError } from "@convex-dev/auth/methods/google/react";

type EmailResult =
  | SignInResult
  | SignUpResult
  | CompleteSignUpState
  | StartPasswordRecoveryResult
  | CompletePasswordRecoveryState
  | CompletePasswordRecoveryResult;

type EmailError = Extract<EmailResult, { userError: unknown }>["userError"];

export function emailMessage(failure: EmailError) {
  switch (failure.error) {
    case "USER_NOT_FOUND":
    case "INVALID_CREDENTIALS":
      return "Check your email and password or request a password reset.";
    case "INVALID_EMAIL":
      return "Enter a valid email address.";
    case "EMAIL_TAKEN":
      return "An account already uses this email. Sign in or reset your password.";
    case "EMAIL_NOT_FOUND":
      return "Check your email address. If you signed up with Google, continue with Google instead.";
    case "RATE_LIMITED":
      return `Too many attempts. Try again in ${Math.ceil(failure.retryAfterMs / 1000)} seconds.`;
    case "PASSWORD_TOO_SHORT":
      return `Use at least ${failure.minimumLength} characters.`;
    case "PASSWORD_TOO_LONG":
      return `Use no more than ${failure.maximumLength} characters.`;
    case "PASSWORD_HAS_SURROUNDING_WHITESPACE":
      return "Remove spaces at the start or end of your password.";
    case "PASSWORD_TOO_COMMON":
      return "This password is too common. Choose a less predictable one.";
    case "MISSING_SECRET":
      return "Open the link in the browser where you requested it, or request a new link here.";
    case "INCORRECT_CODE":
    case "INVALID_CHALLENGE":
      return "This link is invalid or has expired. Request a new link and open the latest email.";
    case "OTHER_ERROR":
      return "We couldn’t complete your request. Check your connection and try again.";
    default:
      failure satisfies never;
      return "Please try again.";
  }
}

export function googleMessage(failure: OauthFlowError) {
  switch (failure.error) {
    case "ACCESS_DENIED":
      return "Google sign-in was canceled. Try again or sign in with email.";
    case "EXPIRED":
      return "Google sign-in timed out. Please try again.";
    case "INVALID_FLOW":
    case "OTHER_ERROR":
      return "Google sign-in failed. Try again or sign in with email.";
    default:
      failure satisfies never;
      return "Please try again.";
  }
}
