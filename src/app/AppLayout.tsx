import { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigationType } from "react-router-dom";
import { RiAndroidFill, RiArrowRightUpLine, RiCloseLine, RiHeartFill, RiMenu3Line, RiUserLine } from "react-icons/ri";
import type { Account } from "../features/account/account";
import { about, dashboard, learn, practice, tutorials, userGuide } from "./navigation";
import logo from "./logo.png";
import { ExternalLink } from "../shared/ui/ExternalLink";
import { PageLoader } from "../shared/ui/PageLoader";
import { Button } from "../shared/ui/button";

const mainLinks = [learn, practice, tutorials, userGuide, about];

const dockAfter = 40;
const hideAfter = 160;
const scrollThreshold = 4;

function Header({ account }: { account?: Account }) {
  const { pathname } = useLocation();
  const [mode, setMode] = useState<"floating" | "docked" | "hidden">("floating");

  // biome-ignore lint/correctness/useExhaustiveDependencies: Navigation resets scroll tracking even when the header stays mounted.
  useEffect(() => {
    let lastY = Math.max(0, window.scrollY);
    setMode(lastY > dockAfter ? "docked" : "floating");
    function onScroll() {
      const y = Math.max(0, window.scrollY);
      const delta = y - lastY;
      // Accumulate small movements so trackpad noise won't reverse the animation.
      if (y > hideAfter && Math.abs(delta) < scrollThreshold) return;
      lastY = y;
      if (y <= dockAfter) setMode("floating");
      else if (y > hideAfter && delta > 0) setMode("hidden");
      else setMode("docked");
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  return (
    <header className="site-header" data-mode={mode}>
      <div className="page-width">
        <Navigation key={pathname} account={account} />
      </div>
    </header>
  );
}

function AccountAvatar({ label }: { label: string }) {
  const name = label === "Google account" ? "" : label.split("@", 1)[0];
  const words = name.match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*/gu) ?? [];
  const initials = words
    .filter((_, index) => index === 0 || index === words.length - 1)
    .map((word) => Array.from(word)[0])
    .join("")
    .toUpperCase();

  return (
    <span
      role="img"
      aria-label={label ? `Signed in as ${label}` : "Signed in"}
      className="grid size-10 shrink-0 place-items-center rounded-full bg-white/10 text-sm font-extrabold text-peach ring-1 ring-peach/30 ring-inset"
    >
      {initials || <RiUserLine aria-hidden size={20} />}
    </span>
  );
}

function Navigation({ account }: { account?: Account }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const links = account ? [dashboard, ...mainLinks] : mainLinks;

  return (
    <nav
      aria-label="Main"
      className="grid grid-cols-[1fr_auto_auto] items-center gap-2 rounded-[34px] bg-ink py-2.5 pr-2.5 pl-5 text-white shadow-lg shadow-ink/10 lg:grid-cols-[auto_1fr_auto] lg:gap-4 lg:pr-3 lg:pl-8"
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
      <div id="navigation" className={`${open ? "flex" : "hidden"} col-span-full flex-col gap-3 pr-3 pb-3 lg:contents`}>
        <div className="flex flex-col gap-0.5 lg:flex-row lg:justify-self-center lg:rounded-full lg:bg-white/10 lg:p-1">
          {links.map(({ label, path }) => (
            <NavLink
              key={path}
              to={path}
              onClick={() => setOpen(false)}
              className="grid min-h-11 items-center rounded-full px-4 text-[0.9375rem] font-semibold whitespace-nowrap text-white/90 hover:font-bold aria-[current=page]:bg-white aria-[current=page]:text-ink lg:min-h-10 lg:text-center"
            >
              <span className="col-start-1 row-start-1">{label}</span>
              {/* Reserve the bold width so adjacent links stay in place on hover. */}
              <span aria-hidden className="invisible col-start-1 row-start-1 font-bold">
                {label}
              </span>
            </NavLink>
          ))}
        </div>
        {account && (
          <div className="flex min-w-0 items-center justify-between gap-2 border-t border-white/15 pt-3 lg:justify-end lg:border-0 lg:pt-0">
            <AccountAvatar label={account.label} />
            <Button variant="accent" className="shrink-0" onClick={() => account.signOut().catch(() => setError(true))}>
              Sign out
            </Button>
          </div>
        )}
      </div>
      {!account && (
        <Button asChild variant="accent" className="col-start-2 row-start-1 justify-self-end lg:col-start-3 lg:px-6">
          <Link to="/login" onClick={() => setOpen(false)}>
            Log in
          </Link>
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

function detectAndroidApp() {
  if (typeof document === "undefined") return false;

  // Only the initial TWA launch carries the package referrer. Keep it across reloads in this tab.
  const fromZen = /^android-app:\/\/app\.zen\.twa(?:\/|$)/.test(document.referrer);
  const key = "zen.androidApp";
  try {
    if (fromZen) sessionStorage.setItem(key, "1");
    return fromZen || sessionStorage.getItem(key) === "1";
  } catch {
    return fromZen;
  }
}

const androidApp = {
  label: "Android APK",
  href: "https://github.com/techbysteve/Zen-React/releases/latest/download/app-release-signed.apk",
};
const footerLinks = [learn, practice, tutorials, ...(detectAndroidApp() ? [] : [androidApp]), about];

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
            {footerLinks.map((link) =>
              "href" in link ? (
                <ExternalLink
                  key={link.href}
                  href={link.href}
                  aria-label="Download Android APK"
                  className="inline-flex items-center justify-center gap-1 py-3 text-white hover:underline"
                >
                  <RiAndroidFill aria-hidden size={16} /> {link.label}
                </ExternalLink>
              ) : (
                <Link key={link.path} to={link.path} className="py-3 transition-colors hover:text-peach">
                  {link.label}
                </Link>
              ),
            )}
            <ExternalLink
              href="https://github.com/techbysteve/Zen-React"
              className="inline-flex items-center justify-center gap-1 py-3 text-peach hover:underline"
            >
              Source code <RiArrowRightUpLine aria-hidden size={16} />
            </ExternalLink>
          </nav>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-5 text-xs text-white/75 sm:text-sm">
          <p>© {new Date().getFullYear()} Zen</p>
          <p className="flex items-center gap-1.5">
            Made in Keralam <RiHeartFill aria-hidden className="text-peach" />
          </p>
        </div>
      </div>
    </footer>
  );
}

export function AppLayout({ account }: { account?: Account }) {
  const { pathname, hash } = useLocation();
  const navigation = useNavigationType();
  const previousPath = useRef(pathname);

  useLayoutEffect(() => {
    if (navigation === "PUSH" && pathname !== previousPath.current && !hash) {
      window.scrollTo(0, 0);
    }
    previousPath.current = pathname;
  }, [navigation, pathname, hash]);

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-white focus:p-3">
        Skip to content
      </a>
      <Header account={account} />
      <main id="main" tabIndex={-1} className="flex-1 has-[>.page-loader]:grid">
        <Suspense fallback={<PageLoader>Loading Zen…</PageLoader>}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
