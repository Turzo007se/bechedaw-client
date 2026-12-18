import { notFound } from "next/navigation";
import Market from "./market";

const staticRoutes = new Set([
  "",
  "listings",
  "categories",
  "about",
  "contact",
  "terms",
  "login",
  "register",
  "unauthorized",
  "become-seller",
  "dashboard",
]);
const tabs = {
  user: ["orders", "reviews", "become-seller", "wishlist", "profile"],
  seller: ["listings", "sales", "purchases", "reviews", "wishlist", "profile"],
  admin: [
    "users",
    "sellers",
    "listings",
    "categories",
    "orders",
    "transactions",
    "reviews",
    "profile",
  ],
};
function known(parts) {
  if (parts.some((part) => part.includes("/"))) return false;
  const path = parts.join("/");
  if (staticRoutes.has(path)) return true;
  if (/^(listings|checkout|orders)\/[a-f\d]{24}$/i.test(path)) return true;
  const [root, role, tab, id, action] = parts;
  if (root !== "dashboard" || !Object.hasOwn(tabs, role)) return false;
  if (parts.length === 2) return true;
  if (!tabs[role].includes(tab)) return false;
  if (parts.length === 3) return true;
  if (path === "dashboard/seller/listings/create") return true;
  if (!/^[a-f\d]{24}$/i.test(id)) return false;
  if (parts.length === 4)
    return ["orders", "transactions", "sales", "purchases"].includes(tab);
  return (
    parts.length === 5 &&
    role === "seller" &&
    tab === "listings" &&
    action === "edit"
  );
}
export default async function Page({ params }) {
  const { route = [] } = await params;
  if (!known(route)) notFound();
  return <Market />;
}
