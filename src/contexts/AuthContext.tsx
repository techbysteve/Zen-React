import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { hasFirebase } from "../legacy/config";

type Auth = typeof import("../firebaseconfig/firebaseconfig").auth;
type Session = ReturnType<typeof sessionFor>;

function sessionFor(auth: Auth, currentUser: Auth["currentUser"]) {
  return {
    currentUser,
    signup: (email: string, password: string) => auth.createUserWithEmailAndPassword(email, password),
    login: (email: string, password: string) => auth.signInWithEmailAndPassword(email, password),
    logout: () => auth.signOut(),
    resetPassword: (email: string) => auth.sendPasswordResetEmail(email),
  };
}

// Public screens render immediately. Only account routes wait for the observer.
const AuthContext = createContext<Session | null | undefined>(undefined);

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(hasFirebase ? undefined : null);
  useEffect(() => {
    if (!hasFirebase) return;
    let active = true;
    let unsubscribe: (() => void) | undefined;
    import("../firebaseconfig/firebaseconfig")
      .then(({ auth }) => {
        if (active) {
          unsubscribe = auth.onAuthStateChanged((user) => setSession(sessionFor(auth, user)));
        }
      })
      .catch(() => { if (active) setSession(null); });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  return <AuthContext.Provider value={session}>{children}</AuthContext.Provider>;
}
