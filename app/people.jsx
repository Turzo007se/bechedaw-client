import { useState } from "react";
import { useShop, useData, Wait, Empty } from "./state";
import Orders from "./orders";
export default function People({ sellers }) {
  const { change } = useShop(),
    people = useData("/admin/people", true),
    list = useData("/admin/listings", true);
  const [q, query] = useState(""),
    [status, filter] = useState(""),
    [open, show] = useState("");
  const items = people.data?.filter(
    (x) =>
      (sellers ? x.role === "seller" || x.app : x.role === "user") &&
      (!status || status === (x.app?.status || x.sellerStatus)) &&
      (x.name + " " + x.email).toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <Wait {...people}>
      <div className="filters">
        <input
          placeholder="Name or email"
          onChange={(e) => query(e.target.value)}
        />
        {sellers && (
          <select onChange={(e) => filter(e.target.value)}>
            <option value="">All statuses</option>
            <option>pending</option>
            <option>approved</option>
            <option>rejected</option>
          </select>
        )}
      </div>
      {!items?.length && <Empty />}
      {items?.map((x) => {
        const action = (a, label) => (
          <button
            className="btn small"
            onClick={() =>
              confirm(label + " " + x.name + "?") &&
              change("/admin/people/" + x._id, { action: a })
            }
          >
            {label}
          </button>
        );
        return (
          <div className="panel" key={x._id}>
            <div className="row">
              <img className="thumb" src={x.image} alt="" />
              <div>
                <b>
                  {x.name} · {x.role}
                </b>
                <p>
                  {x.email} · {x.app?.status || x.sellerStatus}
                </p>
              </div>
              <button onClick={() => show(open === x._id ? "" : x._id)}>
                Details
              </button>
            </div>
            <div className="actions">
              {action("ban", x.isBanned ? "Unban" : "Ban")}
              {x.role === "user" && action("promote", "Promote")}
              {x.app?.status === "pending" && (
                <>
                  {action("approved", "Approve")}
                  {action("rejected", "Reject")}
                </>
              )}
            </div>
            {open === x._id && (
              <>
                <p>
                  {x.address} · {x.phone}
                </p>
                <b>{x.businessName || x.app?.businessName}</b>
                <p>{x.businessDescription || x.app?.businessDescription}</p>
                {x.app?.history?.map((decision, i) => (
                  <p key={i}>
                    {new Date(decision.reviewedAt).toLocaleDateString()} ·{" "}
                    {decision.status}
                  </p>
                ))}
                {x.app?.nidOrDocument && (
                  <img
                    className="product"
                    src={x.app.nidOrDocument}
                    alt="Verification document"
                  />
                )}
                <h3>Listings</h3>
                {list.data
                  ?.filter((y) => y.sellerId === x._id)
                  .map((y) => (
                    <p key={y._id}>
                      {y.title} · {y.status}
                    </p>
                  ))}
                <h3>Orders and sales</h3>
                <Orders person={x._id} />
              </>
            )}
          </div>
        );
      })}
    </Wait>
  );
}
