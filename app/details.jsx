import { useState } from "react";
import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { useShop, useData, Wait, cash, api } from "./state";
import { Save } from "./cards";
export default function Details({ id, checkout }) {
  const { user, act, cats } = useShop(),
    [index, pick] = useState(0);
  const result = useData("/listings/" + id),
    x = result.data,
    { data: health } = useData("/health");
  return (
    <Wait {...result}>
      {x && (
        <div className="split">
          <div>
            <img className="product" src={x.images[index]} alt={x.title} />
            <div className="actions py-3">
              {x.images.map((src, i) => (
                <button key={i} onClick={() => pick(i)}>
                  <img className="thumb" src={src} alt={"Photo " + (i + 1)} />
                </button>
              ))}
            </div>
          </div>
          <div className="panel relative">
            <Save item={x} />
            <small>
              {cats.find((c) => c._id === x.categoryId)?.name} · {x.condition} ·{" "}
              {x.views} views
            </small>
            <h1>{x.title}</h1>
            <h2>{cash(x.price)}</h2>
            <p>{x.description}</p>
            <p>{x.location}</p>
            <h3 className="actions">
              <BadgeCheck />
              {x.seller.businessName || x.seller.name}
            </h3>
            {user?.role === "admin" ? (
              <Link href="/dashboard/admin/listings">Manage listings</Link>
            ) : checkout ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const shippingAddress = e.target.address.value;
                  act(async () => {
                    const r = await api(
                      "/checkout/" + id,
                      { shippingAddress, price: x.price },
                      true,
                    );
                    location.assign(r.url);
                  }, "Opening checkout…");
                }}
              >
                <label>
                  Shipping address
                  <textarea
                    required
                    minLength={5}
                    maxLength={250}
                    name="address"
                    defaultValue={user?.address}
                  />
                </label>
                <button className="btn primary">
                  {health?.demo
                    ? "Simulate payment locally"
                    : "Continue to Stripe"}
                </button>
              </form>
            ) : user?._id === x.sellerId ? (
              <p>Your listing</p>
            ) : (
              <Link href={"/checkout/" + id} className="btn primary">
                Buy now
              </Link>
            )}
            <h3 className="mt-6">
              Seller reviews ({x.reviews.length}){" "}
              {x.average && " · ★ " + x.average.toFixed(1)}
            </h3>
            {x.reviews.map((r) => (
              <p key={r._id}>
                {"★".repeat(r.rating)} · {r.name} — {r.comment}
              </p>
            ))}
          </div>
        </div>
      )}
    </Wait>
  );
}
