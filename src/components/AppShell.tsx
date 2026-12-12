import { useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { RiArrowRightUpLine, RiCloseLine, RiHeartFill, RiMenu3Line } from "react-icons/ri";
import type { Id } from "../../convex/_generated/dataModel";
import { about, dashboard, learn, practice, tutorials, userGuide } from "../navigation";
import logo from "../assets/logo.png";
import { Button } from "./ui/button";

export type Account = {
  id: Id<"users">;
  label: string;
  signOut: () => Promise<void>;
};

const mainLinks = [learn, practice, tutorials, userGuide, about];

function Navigation({ account }: { account?: Account }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const links = account ? [dashboard, ...mainLinks] : mainLinks;

  return (
    <nav
      aria-label="Main"
      className="mx-auto grid max-w-240 grid-cols-[1fr_auto_auto] items-center gap-2 rounded-[34px] bg-ink py-2.5 pr-2.5 pl-5 text-white shadow-lg shadow-ink/10 lg:grid-cols-[auto_1fr_auto] lg:gap-4 lg:pr-3 lg:pl-8"
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <Link
        to="/"
        aria-label="Zen home"
        className="flex min-h-11 items-center justify-self-start"
        onClick={() => setOpen(false)}
      >
        <img src={logo} alt="" width={1000} height={500} className="w-16 lg:w-18" />
      </Link>
      <Button
        ref={toggle}
        variant="ghost"
        className="col-start-3 row-start-1 size-11 p-0 lg:hidden"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="navigation"
        onClick={() => setOpen(!open)}
      >
        {open ? <RiCloseLine aria-hidden size={20} /> : <RiMenu3Line aria-hidden size={20} />}
      </Button>
      <div
        id="navigation"
        className={`${open ? "flex" : "hidden"} col-span-full flex-col gap-3 pr-3 pb-3 lg:contents`}
      >
        <div className="flex flex-col gap-0.5 lg:flex-row lg:justify-self-center lg:rounded-full lg:bg-white/10 lg:p-1">
          {links.map(({ label, path }) => (
            <NavLink
              key={path}
              to={path}
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center rounded-full px-4 text-[0.9375rem] font-semibold whitespace-nowrap text-white/90 transition-colors hover:bg-white/10 hover:text-white aria-[current=page]:bg-white aria-[current=page]:text-ink lg:min-h-10"
            >
              {label}
            </NavLink>
          ))}
        </div>
        {account && (
          <div className="flex min-w-0 items-center justify-between gap-2 border-t border-white/15 pt-3 lg:justify-end lg:border-0 lg:pt-0">
            <span className="truncate text-sm lg:max-w-24" title={account.label}>
              {account.label}
            </span>
            <Button
              variant="accent"
              className="shrink-0"
              onClick={() => account.signOut().catch(() => setError(true))}
            >
              Sign out
            </Button>
          </div>
        )}
      </div>
      {!account && (
        <Button
          asChild
          variant="accent"
          className="col-start-2 row-start-1 justify-self-end lg:col-start-3 lg:px-6"
        >
          <Link to="/login" onClick={() => setOpen(false)}>Log in</Link>
        </Button>
      )}
      {account && error && (
        <p role="alert" className="col-span-full pr-3 pb-2 text-sm lg:text-right">
          Could not sign out. Please try again.
        </p>
      )}
    </nav>
  );
}

function Footer() {
  return (
    <footer className="mt-8 bg-ink text-white">
      <div className="mx-auto max-w-240 px-5 py-6 sm:px-8">
        <div className="flex flex-col items-center gap-4 md:flex-row md:justify-between">
          <Link to="/" aria-label="Zen home" className="flex min-h-11 items-center">
            <img src={logo} alt="" width={1000} height={500} className="w-18" />
          </Link>
          <nav
            aria-label="Footer"
            className="grid w-full grid-cols-3 items-center text-center text-sm font-semibold sm:flex sm:w-auto sm:gap-6"
          >
            {mainLinks.map(({ label, path }) => (
              <Link key={path} to={path} className="py-3 transition-colors hover:text-peach">
                {label}
              </Link>
            ))}
            <a
              href="mailto:zenyoga@gmail.com"
              className="inline-flex items-center justify-center gap-1 py-3 text-peach hover:underline"
            >
              Contact <RiArrowRightUpLine aria-hidden size={16} />
            </a>
          </nav>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-5 text-xs text-white/75 sm:text-sm">
          <p>© {new Date().getFullYear()} Zen</p>
          <p className="flex items-center gap-1.5">
            Made in Kerala <RiHeartFill aria-hidden className="text-peach" />
          </p>
        </div>
      </div>
    </footer>
  );
}

export function AppShell({ account }: { account?: Account }) {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:bg-white focus:p-3">
        Skip to content
      </a>
      <header className="px-3 pt-3 sm:px-6 sm:pt-4">
        <Navigation key={pathname} account={account} />
      </header>
      <main id="main" tabIndex={-1} className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
