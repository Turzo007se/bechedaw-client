import Link from "next/link";
import { useShop, useData, Wait, cash, date, Empty } from "./state";
import { values, Field, Picture } from "./forms";
import { conditions } from "./browse";
export default function Inventory({ id }) {
  const { cats, change } = useShop(),
    result = useData("/inventory", true),
    path = "/dashboard/seller/listings";
  const item = result.data?.find((x) => x._id === id);
  function submit(e) {
    const d = values(e);
    change(
      "/inventory",
      {
        ...d,
        price: Number(d.price),
        _id: item?._id,
        images: [d.image0, d.image1, d.image2, d.image3].filter(Boolean),
      },
      path,
      "Submitted for moderation",
    );
  }
  return (
    <Wait {...result}>
      {id ? (
        !item && id !== "create" ? (
          <Empty>Unknown listing</Empty>
        ) : (
          <form className="panel" onSubmit={submit}>
            <h2>{item ? "Edit listing" : "Create listing"}</h2>
            <Field name="title" maxLength={100} value={item?.title} />
            <Field
              name="description"
              type="textarea"
              value={item?.description}
            />
            <label>
              Category
              <select
                name="categoryId"
                required
                defaultValue={item?.categoryId}
              >
                <option value="">Select category</option>
                {cats.map((x) => (
                  <option key={x._id} value={x._id}>
                    {x.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Condition
              <select name="condition" defaultValue={item?.condition}>
                {conditions.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <Field
              name="price"
              label="Price (BDT)"
              type="number"
              min="100"
              max="10000000"
              value={item?.price}
            />
            <Field name="location" value={item?.location} />
            {[0, 1, 2, 3].map((i) => (
              <Picture
                key={i}
                label={"Image " + (i + 1) + (i ? " (optional)" : "")}
                name={"image" + i}
                optional={!!i}
                value={item?.images[i]}
              />
            ))}
            <button className="btn primary">Submit for approval</button>
          </form>
        )
      ) : (
        <>
          <Link href={path + "/create"} className="btn primary">
            Create listing
          </Link>
          {!result.data?.length && <Empty />}
          {result.data?.map((x) => (
            <div key={x._id} className="row panel">
              <img className="thumb" src={x.images[0]} alt="" />
              <div>
                <b>
                  {x.title} · {cash(x.price)}
                </b>
                <p>
                  {x.status} · {x.views} views · {date(x.createdAt)}
                </p>
              </div>
              {!["sold", "reserved"].includes(x.status) && (
                <div className="actions">
                  <Link href={path + "/" + x._id + "/edit"}>Edit</Link>
                  <button
                    onClick={() =>
                      confirm("Remove this listing?") &&
                      change(
                        "/inventory/" + x._id,
                        null,
                        null,
                        "Removed",
                        "DELETE",
                      )
                    }
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </>
      )}
    </Wait>
  );
}
