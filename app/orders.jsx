import { useState } from "react";
import Link from "next/link";
import { useData, useShop, Wait, date, cash, base, Empty } from "./state";
import { values, Field } from "./forms";
import { receipt } from "./receipt";
export default function Orders({ mode = "orders", id, person, short = false }) {
  const { user: u, change } = useShop(),
    [q, query] = useState(""),
    [status, filter] = useState(""),
    [paid, pay] = useState(""),
    [day, setDay] = useState("");
  const admin = u.role === "admin" && mode !== "purchases",
    sales = mode === "sales",
    transactions = mode === "transactions";
  const result = useData(
    "/orders" + (admin ? "?all=1" : sales ? "?sales=1" : ""),
    true,
  );
  const items = result.data
    ?.filter(
      (x) =>
        (!id || x._id === id) &&
        (!person || [x.buyerId, x.sellerId].includes(person)) &&
        (!day || x.createdAt.startsWith(day)) &&
        (!status || status === x.status) &&
        (!paid || paid === x.paymentStatus) &&
        [x.title, x._id, x.buyer, x.seller, x.payment.transactionId]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase()),
    )
    .slice(0, short ? 3 : undefined);
  const select = (label, list, fn) => (
    <select aria-label={label} onChange={(e) => fn(e.target.value)}>
      <option value="">{label}</option>
      {list.map((x) => (
        <option key={x}>{x}</option>
      ))}
    </select>
  );
  return (
    <Wait {...result}>
      {admin && !id && !short && !person && (
        <div className="filters">
          <input
            placeholder="Order, person or transaction"
            onChange={(e) => query(e.target.value)}
          />
          {select(
            "All statuses",
            [
              "pending",
              "confirmed",
              "shipped",
              "delivered",
              "cancelled",
              "refunded",
            ],
            filter,
          )}
          {select("Payment", ["unpaid", "paid", "refunded", "failed"], pay)}
          <input
            type="date"
            aria-label="Order date"
            onChange={(e) => setDay(e.target.value)}
          />
        </div>
      )}
      {!items?.length && <Empty>No matching orders.</Empty>}
      {items?.map((x) => {
        const action = (action, label, ask = false) => (
          <button
            className="btn small"
            onClick={() => {
              if (!ask || confirm(label + "?"))
                change("/orders/" + x._id, { action }, null, "Order updated");
            }}
          >
            {label}
          </button>
        );
        const buyer = !admin && !sales;
        return (
          <div className="panel" key={x._id}>
            <div className="row">
              <img className="thumb" src={x.image} alt="" />
              <div>
                <h3>
                  {x.title} · {cash(x.amount)}
                </h3>
                <small>
                  #{x._id} · {date(x.createdAt)}
                </small>
                <p>
                  {x.status} · {x.paymentStatus} · {x.payment.method}
                </p>
              </div>
              {!id && (
                <Link href={base(u) + "/" + mode + "/" + x._id}>
                  View details
                </Link>
              )}
            </div>
            <p>
              Buyer · {x.buyer} / Seller · {x.seller}
            </p>
            {(id || transactions || !short) && (
              <small>
                Transaction · {x.payment.transactionId} · {x.payment.status}
              </small>
            )}
            {id && (
              <>
                <p>
                  {x.condition} · Ship to {x.shippingAddress}
                </p>
                {x.events.map((event) => (
                  <div key={event.status}>
                    ✓ {event.status} · {new Date(event.at).toLocaleString()}
                  </div>
                ))}
              </>
            )}
            {!short && (
              <div className="actions mt-3">
                {buyer && x.status === "pending" && x.url && (
                  <>
                    <a href={x.url}>Resume payment</a>
                    <button
                      onClick={() =>
                        confirm("Cancel order?") &&
                        change("/checkout/" + x._id + "/cancel", {})
                      }
                    >
                      Cancel
                    </button>
                  </>
                )}
                {sales &&
                  x.status === "confirmed" &&
                  action("shipped", "Mark as shipped")}
                {(sales || buyer) &&
                  x.status === "shipped" &&
                  action("delivered", "Mark as delivered", true)}
                {x.paymentStatus === "paid" && (
                  <>
                    <button className="btn small" onClick={() => receipt(x)}>
                      PDF receipt
                    </button>
                    {x.refundRequested
                      ? admin
                        ? action("refund", "Issue refund", true)
                        : "Refund requested"
                      : buyer && action("request", "Request refund", true)}
                  </>
                )}
              </div>
            )}
            {!short && buyer && x.status === "delivered" && !x.reviewed && (
              <details>
                <summary>Leave a review</summary>
                <form
                  onSubmit={(e) => {
                    const d = values(e);
                    change(
                      "/orders/" + x._id,
                      { ...d, rating: Number(d.rating), action: "review" },
                      null,
                      "Review published",
                    );
                  }}
                >
                  <Field name="rating" type="number" min="1" max="5" />
                  <Field name="comment" type="textarea" />
                  <button className="btn primary">Submit review</button>
                </form>
              </details>
            )}
          </div>
        );
      })}
    </Wait>
  );
}
