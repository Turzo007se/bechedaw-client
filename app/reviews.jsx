import { useShop, useData, Wait, Empty } from "./state";
export default function Reviews({ short = false }) {
  const { user, change } = useShop(),
    admin = user.role === "admin",
    list = useData(admin ? "/admin/reviews" : "/orders/reviews", true);
  return (
    <Wait {...list}>
      {!list.data?.length && <Empty>No reviews yet.</Empty>}
      {list.data?.slice(0, short ? 3 : undefined).map((x) => (
        <div className="panel" key={x._id}>
          <b>
            {x.title} · {"★".repeat(x.rating)}
          </b>
          <p>
            {x.name} — {x.comment}
          </p>
          {admin && (
            <button
              onClick={() =>
                confirm("Remove review?") &&
                change(
                  "/admin/reviews/" + x._id,
                  null,
                  null,
                  "Removed",
                  "DELETE",
                )
              }
            >
              Remove
            </button>
          )}
        </div>
      ))}
    </Wait>
  );
}
