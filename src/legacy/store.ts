import { collection, getDocs, getFirestore, limit, query, where } from "firebase/firestore";
import { app } from "../firebaseconfig/firebaseconfig";

export const fstore = getFirestore(app);

export async function findProgress(uid: string) {
  const users = collection(fstore, "users");
  const result = await getDocs(query(users, where("uid", "==", uid), limit(1)));
  const progress = result.docs[0];
  if (!progress) throw new Error("No legacy progress found for this account");
  return progress;
}
