import { useRef } from "react";
import { increment, updateDoc } from "firebase/firestore";
import { useAuth } from "../contexts/AuthContext";
import { auth } from "../firebaseconfig/firebaseconfig";
import { findProgress } from "./store";

// Practice can open before Dashboard. Resolve the signed-in user's own
// document before writing and never rely on another screen's cached totals.
export function usePracticeCounter() {
  const uid = useAuth()?.currentUser?.uid;
  const progress = useRef<ReturnType<typeof findProgress> | null>(null);

  return async (movement: string) => {
    if (!uid || auth.currentUser?.uid !== uid) return;
    try {
      progress.current ??= findProgress(uid);
      const { ref } = await progress.current;
      if (auth.currentUser?.uid === uid) {
        await updateDoc(ref, { [movement]: increment(1) });
      }
    } catch (error) {
      progress.current = null;
      console.error("Could not update Practice totals", error);
    }
  };
}
