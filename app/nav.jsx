import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, ShoppingBag, ChevronDown } from "lucide-react";
import { useState } from "react";
import { api, base, purchases, useShop, selling } from "./state";
const links = {
  "/": "Home",
  "/listings": "Browse Listings",
  "/categories": "Categories",
  "/about": "About Us",
  "/contact": "Contact",
};
export function Logo() {
  return (
    <Link href="/" className="logo">
      <i>
        <ShoppingBag size={23} strokeWidth={2.4} />
      </i>
      Bechedaw<span>.com</span>
    </Link>
  );
}
export function Nav() {
  const { user: u, act, router } = useShop(),
    path = usePathname(),
    [open, set] = useState("");
  const toggle = (k) => set(open === k ? "" : k);
  return (
    <header
      onClick={(e) => {
        if (e.target.closest("a")) set("");
      }}
    >
      <div className="wrap bar">
        <Logo />
        <nav className={open === "nav" ? "show" : ""}>
          {Object.entries(links).map(([url, name]) => (
            <Link key={url} className={path === url ? "active" : ""} href={url}>
              {name}
            </Link>
          ))}
        </nav>
        <form
          className="search"
          onSubmit={(e) => {
            e.preventDefault();
            router.push("/listings?q=" + encodeURIComponent(e.target.q.value));
            set("");
          }}
        >
          <Search size={18} />
          <input
            aria-label="Search listings"
            name="q"
            placeholder="Search listings…"
            maxLength={100}
          />
        </form>
        {u === undefined ? (
          <span className="loading loading-spinner" />
        ) : u ? (
          <div className="relative">
            <button
              className="flex items-center gap-1"
              onClick={() => toggle("user")}
            >
              <img className="avatarPic" src={u.image} alt={u.name} />
              <ChevronDown size={16} />
            </button>
            {open === "user" && (
              <div className="pop">
                <strong>{u.name}</strong>
                <Link href={base(u)}>Dashboard</Link>
                {selling(u) && (
                  <Link href={base(u) + "/listings"}>My Listings</Link>
                )}
                <Link
                  href={
                    u.role === "admin"
                      ? "/dashboard/admin/orders"
                      : purchases(u)
                  }
                >
                  {u.role === "admin" ? "Manage Orders" : "My Orders"}
                </Link>
                <Link href={base(u) + "/profile"}>Profile Settings</Link>
                <button
                  onClick={() => {
                    set("");
                    act(() => api("/auth/sign-out", {}), "Signed out", "/");
                  }}
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            <Link href="/login">Login</Link>
            <Link href="/register" className="btn primary small">
              Register
            </Link>
          </>
        )}
        <button
          className="burger"
          aria-label="Menu"
          onClick={() => toggle("nav")}
        >
          <Menu />
        </button>
      </div>
    </header>
  );
}
export function Footer() {
  const { tell } = useShop();
  const share = encodeURIComponent(
    process.env.NEXT_PUBLIC_SITE_URL ||
      "https://web-production-0508aa33.up.railway.app",
  );
  return (
    <footer>
      <div className="wrap foot">
        <div>
          <Logo />
          <p>A community marketplace for pre-owned goods across Bangladesh.</p>
          <div className="flex gap-4">
            Share{" "}
            <a
              href={"https://www.facebook.com/sharer/sharer.php?u=" + share}
              aria-label="Share on Facebook"
            >
              Facebook
            </a>
            <a
              href={"https://x.com/intent/post?url=" + share}
              aria-label="Share on X"
            >
              𝕏
            </a>
          </div>
        </div>
        <div>
          <b>Explore</b>
          {Object.entries(links)
            .slice(1)
            .map(([url, name]) => (
              <Link key={url} href={url}>
                {name}
              </Link>
            ))}
        </div>
        <div>
          <b>Help</b>
          <Link href="/terms">Terms</Link>
          <Link href="/contact">Contact support</Link>Dhaka, Bangladesh
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            tell("Newsletter preview only. No email stored.");
          }}
        >
          <b>Fresh finds in your inbox</b>
          <input type="email" required placeholder="Email address" />
          <button className="btn primary">Subscribe</button>
        </form>
      </div>
      <div className="wrap py-6">© {new Date().getFullYear()} Bechedaw.com</div>
    </footer>
  );
}
