import Link from "next/link";
import { useShop, base, selling } from "./state";
import Overview from "./overview";
import Orders from "./orders";
import Reviews from "./reviews";
import Inventory from "./inventory";
import People from "./people";
import { Moderate, ManageCategories } from "./moderation";
import { Apply, Profile } from "./profile";
import Browse from "./browse";
import { Failure } from "./info";
export default function Dashboard({ parts }) {
  const { user: u } = useShop(),
    [, role, tab = "", id] = parts;
  const admin = role === "admin",
    shop = selling(u),
    pending = role === "seller" && !shop;
  if (role !== u.role) return <Failure denied />;
  const nav = {
    "": pending ? "Seller status" : "Overview",
    ...(admin
      ? {
          users: "Manage users",
          sellers: "Manage sellers",
          listings: "Manage listings",
          categories: "Categories",
          orders: "Manage orders",
          transactions: "Transactions",
          reviews: "Manage reviews",
          purchases: "My orders",
        }
      : shop
        ? {
            listings: "My listings",
            sales: "My sales",
            purchases: "My purchases",
          }
        : pending
          ? { purchases: "My purchases" }
          : { orders: "My orders", "become-seller": "Become a Seller" }),
    ...(!admin && { reviews: "My reviews" }),
    wishlist: "Wishlist",
    profile: "Profile settings",
  };
  if (!Object.hasOwn(nav, tab)) return <Failure denied />;
  const view = {
    "": pending ? <Apply /> : <Overview />,
    users: <People />,
    sellers: <People sellers />,
    listings: admin ? <Moderate /> : <Inventory id={id} />,
    categories: <ManageCategories />,
    reviews: <Reviews />,
    profile: <Profile />,
    wishlist: <Browse saved />,
    "become-seller": <Apply />,
  }[tab];
  return (
    <div className="dashboard">
      <aside>
        <div className="actions">
          <img src={u.image} className="avatarPic" alt="" />
          <b>{u.name}</b>
        </div>
        <p>
          {role} · {u.email}
        </p>
        <nav>
          {Object.entries(nav).map(([key, label]) => (
            <Link
              className={key === tab ? "current" : ""}
              key={key}
              href={base(u) + (key ? "/" + key : "")}
            >
              {label}
            </Link>
          ))}
        </nav>
      </aside>
      <main>
        <h1>{nav[tab]}</h1>
        {view || (
          <>
            {tab === "transactions" && <Overview transactions />}
            <Orders mode={tab} id={id} />
          </>
        )}
      </main>
    </div>
  );
}
