"use client";
import { Suspense, useEffect } from "react";
import { usePathname } from "next/navigation";
import { base, useShop, Loading, selling, purchases } from "../state";
import Home, { Categories } from "../home";
import { Nav, Footer } from "../nav";
import Browse from "../browse";
import Details from "../details";
import Assistant from "../assistant";
import Dashboard from "../dashboard";
import Access from "../access";
import { Info, Failure } from "../info";
function Routes() {
  const path = usePathname(),
    parts = path.slice(1).split("/"),
    [root, id] = parts;
  const { user, router } = useShop();
  const needed = ["dashboard", "checkout", "orders", "become-seller"].includes(
    root,
  );
  let redirect;
  if (needed && user === null)
    redirect = "/login?next=" + encodeURIComponent(path);
  else if (user) {
    if (path === "/dashboard" || root === "login" || root === "register")
      redirect = base(user);
    if (root === "orders")
      redirect =
        (user.role === "admin" ? base(user) + "/purchases" : purchases(user)) +
        "/" +
        id;
    if (
      path === "/become-seller" ||
      (path === "/dashboard/user/become-seller" && selling(user))
    )
      redirect =
        user.role === "user" ? "/dashboard/user/become-seller" : base(user);
  }
  useEffect(() => {
    if (redirect) router.replace(redirect);
  }, [redirect, router]);
  if (redirect || (needed && !user))
    return (
      <div className="wrap">
        <Loading />
      </div>
    );
  if (path === "/") return <Home />;
  if (root === "dashboard") return <Dashboard parts={parts} />;
  return (
    <main className="wrap content">
      {root === "listings" && !id ? (
        <Browse />
      ) : ["listings", "checkout"].includes(root) && id ? (
        <Details id={id} checkout={root === "checkout"} />
      ) : path === "/categories" ? (
        <>
          <h1>Categories</h1>
          <Categories full />
        </>
      ) : ["/about", "/contact", "/terms"].includes(path) ? (
        <Info slug={root} />
      ) : ["/login", "/register"].includes(path) ? (
        <Access register={root === "register"} />
      ) : (
        <Failure denied={root === "unauthorized"} />
      )}
    </main>
  );
}
export default function Page() {
  const path = usePathname();
  return (
    <>
      <Nav />
      <Suspense fallback={<Loading />}>
        <Routes key={path} />
      </Suspense>
      {!path.startsWith("/dashboard") && <Footer />}
      <Assistant />
    </>
  );
}
