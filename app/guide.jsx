import Link from "next/link";
import {
  UserPlus,
  ShoppingBag,
  LockKeyhole,
  Star,
  BadgeCheck,
  ListChecks,
  MessagesSquare,
  Sparkles,
} from "lucide-react";
import { useData } from "./state";
export default function Guide({ sell }) {
  const { data } = useData("/testimonials");
  return (
    <>
      {[
        [
          "How Bechedaw.com works",
          [
            "Create an account",
            "List or browse",
            "Pay securely",
            "Receive and review",
          ],
          [UserPlus, ShoppingBag, LockKeyhole, Star],
        ],
        [
          "Why Bechedaw.com?",
          [
            "Verified sellers",
            "Moderated listings",
            "Secure payments",
            "Community reviews",
            "AI shopping assistant",
          ],
          [BadgeCheck, ListChecks, LockKeyhole, MessagesSquare, Sparkles],
        ],
      ].map(([title, labels, icons]) => (
        <section key={title}>
          <h2>{title}</h2>
          <div className="features">
            {labels.map((label, i) => {
              const Icon = icons[i];
              return (
                <div key={label}>
                  <Icon />
                  {label}
                </div>
              );
            })}
          </div>
        </section>
      ))}
      {!!data?.length && (
        <section>
          <h2>From the community</h2>
          <div className="features">
            {data.map((x) => (
              <div key={x._id}>
                {"★".repeat(x.rating)}
                <p>{x.comment}</p>
                {x.name}
              </div>
            ))}
          </div>
        </section>
      )}
      <section className="line panel">
        <h2>Ready to clear some space?</h2>
        <Link className="btn primary" href={sell}>
          Start Selling
        </Link>
      </section>
    </>
  );
}
