import { Loader } from "./loader";

export function PageLoader({ children }: { children: string }) {
  return <Loader className="page-loader place-self-center p-6">{children}</Loader>;
}
