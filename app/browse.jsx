import { useSearchParams, usePathname } from "next/navigation";
import Link from "next/link";
import { useShop, useData, Wait } from "./state";
import { Cards } from "./cards";
export const conditions = ["new", "like-new", "used", "refurbished"];
export default function Browse({ saved = false }) {
  const { cats, router } = useShop(),
    params = useSearchParams(),
    path = usePathname();
  const query = params.toString(),
    page = Number(params.get("page") || 1);
  const results = useData(
    (saved ? "/inventory/wishlist" : "/listings") + "?" + query,
    saved,
  );
  const field = (name, label, type = "text") => (
    <input
      name={name}
      type={type}
      min="0"
      placeholder={label}
      aria-label={label}
      defaultValue={params.get(name) || ""}
    />
  );
  const select = (name, label, opts) => (
    <select
      name={name}
      aria-label={label}
      defaultValue={params.get(name) || ""}
    >
      <option value="">{label}</option>
      {opts.map((x) => (
        <option key={x._id || x} value={x._id || x}>
          {x.name || x}
        </option>
      ))}
    </select>
  );
  return (
    <>
      <h1>{saved ? "Wishlist" : "Browse Listings"}</h1>
      <form
        key={query + cats.length}
        className="filters panel"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(path + "?" + new URLSearchParams(new FormData(e.target)));
        }}
      >
        {field("q", "Search products")}
        {select("category", "All categories", cats)}
        {select("condition", "All conditions", conditions)}
        {field("location", "Location")}
        {field("min", "Min ৳", "number")}
        {field("max", "Max ৳", "number")}
        {select("sort", "Newest", [
          { _id: "low", name: "Lowest price" },
          { _id: "high", name: "Highest price" },
          { _id: "popular", name: "Most viewed" },
        ])}
        <div className="actions">
          <button className="btn primary small">Search</button>
          <Link href={path}>Clear</Link>
        </div>
      </form>
      <Wait {...results}>
        <p>{results.data?.total} available</p>
        <Cards items={results.data?.items} />
        <div className="actions py-6">
          {Array.from({ length: results.data?.pages || 0 }, (_, i) => {
            const p = new URLSearchParams(query);
            p.set("page", i + 1);
            return (
              <Link
                key={i}
                className={"btn " + (page === i + 1 ? "primary" : "")}
                href={path + "?" + p}
              >
                {i + 1}
              </Link>
            );
          })}
        </div>
      </Wait>
    </>
  );
}
