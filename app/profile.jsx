import { useShop, selling, date } from "./state";
import { values, Field, Business, Picture } from "./forms";
export function Profile() {
  const { user: u, change } = useShop();
  return (
    <form
      className="panel"
      onSubmit={(e) => change("/account/profile", values(e))}
    >
      <h2>{u.email}</h2>
      <Field name="name" value={u.name} />
      <Picture value={u.image} />
      <Field
        name="phone"
        type="tel"
        pattern={"[+0-9 \\(\\)\\-]{6,24}"}
        optional
        value={u.phone}
      />
      <Field name="address" maxLength={500} optional value={u.address} />
      {selling(u) && <Business user={u} />}
      <button className="btn primary">Update profile</button>
    </form>
  );
}
export function Apply() {
  const { user: u, change } = useShop();
  return (
    <div className="panel">
      <h2>Become a Seller</h2>
      {u.app && <p>Application status · {u.app.status}</p>}
      {u.app?.history?.map((entry, i) => (
        <p key={i}>
          {date(entry.reviewedAt)} · {entry.status}
        </p>
      ))}
      {u.role === "seller" && (
        <section>
          <h3>Notifications</h3>
          {u.notices.length ? (
            u.notices.map((n) => (
              <p key={n._id}>
                {date(n.createdAt)} · {n.message}
              </p>
            ))
          ) : (
            <p>No updates yet.</p>
          )}
        </section>
      )}
      {u.app?.status !== "pending" && (
        <form
          onSubmit={(e) =>
            change("/account/apply", values(e), null, "Submitted for review")
          }
        >
          <Business />
          <button className="btn primary">Apply</button>
        </form>
      )}
    </div>
  );
}
