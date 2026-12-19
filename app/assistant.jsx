import { useState, useRef, useEffect } from "react";
import { Sparkles, X, Send } from "lucide-react";
import Link from "next/link";
import { api, cash, useShop } from "./state";
import { priceCategory, priceRange } from "./category-prices.mjs";
export default function Assistant() {
  const { cats } = useShop();
  const [open, toggle] = useState(false),
    [chat, set] = useState([]),
    [busy, spin] = useState(false),
    end = useRef();
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [chat, busy, open]);
  async function submit(e) {
    e.preventDefault();
    const q = e.target.q.value.trim();
    if (!q || busy) return;
    const next = [...chat, { q }];
    set(next);
    spin(true);
    e.target.reset();
    try {
      const category = priceCategory(
        q,
        cats.length ? cats : await api("/categories"),
      );
      const result = category
        ? await priceRange(category, api, cash)
        : await api("/assistant", {
            messages: next
              .filter((x) => x.q)
              .map((x) => x.q)
              .slice(-6),
          });
      set([...next, result]);
    } catch (e) {
      set([...next, { reply: e.message + " Please retry." }]);
    } finally {
      spin(false);
    }
  }
  return (
    <>
      {open && (
        <aside className="chatBox panel">
          <div className="line">
            <b>Bechedaw Assistant</b>
            <button aria-label="Close" onClick={() => toggle(false)}>
              <X />
            </button>
          </div>
          <div className="scroll">
            <p>
              What are you looking for? Try “headphones under ৳5,000 in Dhaka”.
            </p>
            {chat.map((x, i) => (
              <div className={x.q ? "question" : "answer"} key={i}>
                {x.q || x.reply}
                {x.items?.map((y) => (
                  <Link
                    key={y._id}
                    href={"/listings/" + y._id}
                    onClick={() => toggle(false)}
                  >
                    {y.title} · {cash(y.price)} · {y.condition} · {y.location}
                  </Link>
                ))}
                {x.category && (
                  <Link href={"/listings?category=" + x.category._id}>
                    Browse {x.category.name}
                  </Link>
                )}
              </div>
            ))}
            {busy && <span className="loading loading-dots" />}
            <div ref={end} />
          </div>
          <form className="actions" onSubmit={submit}>
            <input
              required
              maxLength={600}
              name="q"
              placeholder="Ask about a product…"
            />
            <button disabled={busy} aria-label="Send">
              <Send size={20} />
            </button>
          </form>
        </aside>
      )}
      <button
        className="bot"
        aria-label="Bechedaw Assistant"
        onClick={() => toggle(!open)}
      >
        <Sparkles size={24} />
      </button>
    </>
  );
}
