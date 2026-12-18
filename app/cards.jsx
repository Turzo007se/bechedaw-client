import Link from "next/link";
import { Heart, MapPin, ArrowUpRight } from "lucide-react";
import { useShop, cash, Empty } from "./state";
export function Save({ item }) {
  const { user, change, router } = useShop();
  if (user?.role === "admin") return null;
  const saved = user?.wishlist?.includes(item._id);
  return (
    <button
      aria-label={saved ? "Remove from wishlist" : "Save listing"}
      className="save"
      onClick={() =>
        user
          ? change(
              "/account/save/" + item._id,
              {},
              null,
              saved ? "Removed" : "Saved to wishlist",
            )
          : router.push("/login")
      }
    >
      <Heart
        size={18}
        color={saved ? "#d74256" : "currentColor"}
        fill={saved ? "#d74256" : "none"}
      />
    </button>
  );
}
export function Cards({ items }) {
  const { cats } = useShop();
  return !items?.length ? (
    <Empty>No available listings here yet.</Empty>
  ) : (
    <div className="cards">
      {items.map((x) => (
        <article key={x._id}>
          <Link href={"/listings/" + x._id}>
            <div className="cover">
              <img src={x.images[0]} alt={x.title} />
              <span className="pill">{x.condition}</span>
            </div>
            <div className="copy">
              <small>{cats.find((c) => c._id === x.categoryId)?.name}</small>
              <h3>{x.title}</h3>
              <p>{x.description}</p>
              <strong>{cash(x.price)}</strong>
              <small className="flex items-center gap-1">
                <MapPin size={14} />
                {x.location}
              </small>
              <b>
                View details <ArrowUpRight size={17} />
              </b>
            </div>
          </Link>
          <Save item={x} />
        </article>
      ))}
    </div>
  );
}
