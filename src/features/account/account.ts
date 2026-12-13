import type { Id } from "../../../convex/_generated/dataModel";

export type Account = {
  id: Id<"users">;
  label: string;
  signOut: () => Promise<void>;
};
