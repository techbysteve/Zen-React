import type { ComponentPropsWithoutRef, SubmitEvent } from "react";

function showModal(dialog: HTMLDialogElement | null) {
  if (!dialog) return;
  // showModal moves focus, so check the opener before the browser does that.
  dialog.toggleAttribute("data-instant", document.activeElement?.matches(":focus-visible"));
  dialog.showModal();
}

// Keep the native focus trap until the exit finishes. Escape and keyboard
// submissions still use the browser's immediate dismissal.
async function closeAfterTransition(event: SubmitEvent<HTMLDialogElement>) {
  if (
    event.defaultPrevented ||
    event.target.method !== "dialog" ||
    event.nativeEvent.submitter?.matches(":focus-visible")
  )
    return;

  event.preventDefault();
  const dialog = event.currentTarget;
  dialog.dataset.closing = "";
  await Promise.allSettled(dialog.getAnimations().map((animation) => animation.finished));
  dialog.close();
}

export function Dialog({ className = "", ...props }: ComponentPropsWithoutRef<"dialog">) {
  return (
    <dialog
      ref={showModal}
      className={`detail-dialog m-auto bg-white text-ink ${className}`}
      onSubmit={closeAfterTransition}
      {...props}
    />
  );
}
