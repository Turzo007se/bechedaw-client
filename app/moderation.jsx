import { useState } from "react";
import { useShop, useData, Wait, cash, Empty } from "./state";
import { Field, Picture, values } from "./forms";
export function Moderate() {
  const { change } = useShop(),
    result = useData("/admin/listings", true),
    [q, query] = useState(""),
    [status, set] = useState(""),
    [sort, order] = useState("");
  const items = result.data
    ?.filter(
      (x) =>
        (!status || x.status === status) &&
        (x.title + " " + x.description).toLowerCase().includes(q.toLowerCase()),
    )
    .sort((a, b) =>
      sort === "price"
        ? a.price - b.price
        : sort === "views"
          ? b.views - a.views
          : 0,
    );
  return (
    <Wait {...result}>
      <div className="filters">
        <input
          placeholder="Search listings"
          onChange={(e) => query(e.target.value)}
        />
        <select onChange={(e) => set(e.target.value)}>
          <option value="">All statuses</option>
          {[
            "pending",
            "approved",
            "rejected",
            "sold",
            "reserved",
            "removed",
          ].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select onChange={(e) => order(e.target.value)}>
          <option>Newest</option>
          <option>price</option>
          <option>views</option>
        </select>
      </div>
      {!items?.length && <Empty />}
      {items?.map((x) => {
        const action = (a, label) => (
          <button
            className="btn small"
            onClick={() => {
              if (a !== "removed" || confirm("Remove listing?"))
                change("/admin/listings/" + x._id, { action: a });
            }}
          >
            {label}
          </button>
        );
        return (
          <div className="panel" key={x._id}>
            <div className="row">
              {x.images.map((img, i) => (
                <img className="thumb" key={i} src={img} alt="" />
              ))}
              <b>
                {x.title} · {cash(x.price)}
              </b>
              {x.status}
            </div>
            <p>
              {x.description} · {x.location} · {x.condition}
            </p>
            {["pending", "approved", "rejected"].includes(x.status) && (
              <div className="actions">
                {x.status !== "approved"
                  ? action("approved", "Approve")
                  : action("feature", x.isFeatured ? "Unfeature" : "Feature")}
                {x.status !== "rejected" && action("rejected", "Reject")}
                {action("removed", "Remove")}
              </div>
            )}
          </div>
        );
      })}
    </Wait>
  );
}
export function ManageCategories() {
  const path = "/admin/categories",
    result = useData(path, true),
    { change } = useShop(),
    [item, set] = useState(null);
  return (
    <Wait {...result}>
      <button className="btn primary" onClick={() => set({})}>
        Add category
      </button>
      {item && (
        <form
          className="panel"
          key={item._id || "new"}
          onSubmit={async (e) => {
            const d = values(e);
            if (
              await change(path, {
                ...d,
                _id: item._id,
                isActive: !!d.isActive,
              })
            )
              set(null);
          }}
        >
          <Field name="name" value={item.name} maxLength={50} />
          <Field name="description" type="textarea" value={item.description} />
          <Picture value={item.image} />
          <label>
            <input
              type="checkbox"
              name="isActive"
              defaultChecked={item.isActive ?? true}
            />{" "}
            Active
          </label>
          <button className="btn primary">Save category</button>
        </form>
      )}
      {result.data?.map((x) => (
        <div className="row panel" key={x._id}>
          <img src={x.image} className="thumb" alt="" />
          {x.name} · {x.isActive ? "Active" : "Inactive"}
          <button onClick={() => set(x)}>Edit</button>
          <button
            onClick={() =>
              confirm("Delete category?") &&
              change(path + "/" + x._id, null, null, "Deleted", "DELETE")
            }
          >
            Delete
          </button>
        </div>
      ))}
    </Wait>
  );
}
