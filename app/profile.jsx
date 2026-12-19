import { useState } from "react";
import { KeyRound } from "lucide-react";
import { useShop, selling, date, api } from "./state";
import { values, Field, Business, Picture } from "./forms";
function PasswordSettings() {
  const { user, tell } = useShop();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function submit(event) {
    const form = event.currentTarget;
    const { currentPassword, newPassword, confirmation } = values(event);
    if (pending) return;
    if (newPassword !== confirmation)
      return setError("The new passwords do not match.");
    if (currentPassword === newPassword)
      return setError("Choose a different password.");
    setPending(true);
    setError("");
    try {
      await api("/account/password", { currentPassword, newPassword }, true);
      form.reset();
      tell("Password changed. Other sessions have been signed out.");
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  }
  return (
    <form
      className="panel"
      method="post"
      onSubmit={submit}
      aria-label="Change password"
    >
      <div>
        <h2 className="actions">
          <KeyRound size={22} />
          Change password
        </h2>
        <p>
          Use 6–128 characters with uppercase and lowercase letters. Changing
          your password signs you out on other devices.
        </p>
      </div>
      <input
        hidden
        type="email"
        autoComplete="username"
        value={user.email}
        readOnly
      />
      <Field
        label="Current password"
        name="currentPassword"
        type="password"
        autoComplete="current-password"
        maxLength={128}
        disabled={pending}
      />
      <Field
        label="New password"
        name="newPassword"
        type="password"
        autoComplete="new-password"
        minLength={6}
        maxLength={128}
        pattern="(?=.*[a-z])(?=.*[A-Z]).{6,}"
        title="Include uppercase and lowercase letters."
        disabled={pending}
      />
      <Field
        label="Confirm new password"
        name="confirmation"
        type="password"
        autoComplete="new-password"
        maxLength={128}
        disabled={pending}
      />
      {error && (
        <span role="alert" className="text-red-700">
          {error}
        </span>
      )}
      <button className="btn primary" disabled={pending}>
        {pending ? "Changing password…" : "Change password"}
      </button>
    </form>
  );
}
export function Profile() {
  const { user: u, change } = useShop();
  return (
    <>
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
      {u.canChangePassword && <PasswordSettings />}
    </>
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
