import { Loader } from "./ui/loader";

export function PageLoader({ children }: { children: string }) {
  return <Loader className="page-loader place-self-center p-6">{children}</Loader>;
}
