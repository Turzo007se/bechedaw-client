import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { values, Picture, Business, Field } from "./forms";
import { useShop, api } from "./state";
export default function Access({ register }) {
  const query = useSearchParams(),
    [sell, set] = useState(!!query.get("sell")),
    { act, busy } = useShop();
  const next = query.get("next");
  return (
    <form
      className="panel narrow"
      onSubmit={(e) => {
        const data = values(e);
        act(
          async () => {
            if (register)
              await api("/account/register", {
                ...data,
                role: sell ? "seller" : "user",
              });
            await api("/auth/sign-in/email", {
              email: data.email,
              password: data.password,
            });
            await api("/account/me", null, true);
          },
          register ? "Account created" : "Welcome back",
          next && /^\/(checkout|dashboard|orders)\//.test(next)
            ? next
            : "/dashboard",
        );
      }}
    >
      <h1>{register ? "Join Bechedaw" : "Welcome back"}</h1>
      {register && (
        <>
          <div className="actions">
            {[false, true].map((s) => (
              <button
                type="button"
                key={String(s)}
                className={"btn " + (s === sell ? "primary" : "")}
                onClick={() => set(s)}
              >
                I want to {s ? "sell" : "buy"}
              </button>
            ))}
          </div>
          <Field name="name" />
          <Picture label="Profile image" />
        </>
      )}
      <Field name="email" type="email" />
      <Field
        name="password"
        type="password"
        minLength={6}
        maxLength={128}
        pattern={register ? "(?=.*[a-z])(?=.*[A-Z]).{6,}" : undefined}
        title="Use uppercase and lowercase letters, minimum six characters"
      />
      {register && sell && <Business />}
      <button className="btn primary" disabled={busy}>
        {register ? "Create account" : "Login"}
      </button>
      <Link href={register ? "/login" : "/register"}>
        {register ? "Already registered? Login" : "Create an account"}
      </Link>
    </form>
  );
}
