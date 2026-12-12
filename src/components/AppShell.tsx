import { useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { RiCloseLine, RiMenu3Line } from "react-icons/ri";
import { dashboard, learn, practice } from "../navigation";
import logo from "../assets/logo.png";
import { Button } from "./ui/button";

type Account = {
  email: string | null;
  signOut: () => Promise<void>;
};

function Navigation({ account }: { account?: Account }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const links = [
    ...(account ? [dashboard] : []),
    learn,
    practice,
    { label: "Tutorials", path: "/tutorials" },
    { label: "User guide", path: "/instructions" },
    { label: "About", path: account ? "/about" : "/aboutus" },
  ];

  return (
    <nav
      aria-label="Main"
      className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-3 lg:px-8"
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <Link to="/" aria-label="Zen home" onClick={() => setOpen(false)}>
        <img src={logo} alt="" className="w-20 lg:w-24" />
      </Link>
      <Button
        ref={toggle}
        variant="ghost"
        className="px-3 lg:hidden"
        aria-expanded={open}
        aria-controls="navigation"
        onClick={() => setOpen(!open)}
      >
        Menu
        {open ? <RiCloseLine aria-hidden size={20} /> : <RiMenu3Line aria-hidden size={20} />}
      </Button>
      <div
        id="navigation"
        className={`${open ? "flex" : "hidden"} w-full flex-col gap-1 lg:flex lg:w-auto lg:flex-1 lg:flex-row lg:items-center lg:justify-end`}
      >
        {links.map(({ label, path }) => (
          <NavLink
            key={path}
            to={path}
            onClick={() => setOpen(false)}
            className="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold hover:bg-white/10 aria-[current=page]:text-peach"
          >
            {label}
          </NavLink>
        ))}
        <div className="mt-2 flex flex-wrap items-center gap-2 lg:mt-0 lg:ml-auto">
          {account ? (
            <>
              <span className="max-w-44 truncate text-sm" title={account.email ?? undefined}>
                {account.email}
              </span>
              <Button variant="accent" onClick={() => account.signOut().catch(() => setError(true))}>
                Sign out
              </Button>
              {error && <p role="alert">Could not sign out. Please try again.</p>}
            </>
          ) : (
            <>
              <Button asChild variant="ghost"><Link to="/login">Sign in</Link></Button>
              <Button asChild variant="accent"><Link to="/signup">Sign up</Link></Button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export function AppShell({ account }: { account?: Account }) {
  const { pathname } = useLocation();
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:bg-white focus:p-3">
        Skip to content
      </a>
      <header className="bg-ink text-white">
        <Navigation key={pathname} account={account} />
        <div className="h-1 bg-linear-to-r from-[#fd9696] to-[#f8f873]" />
      </header>
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
    </>
  );
}
