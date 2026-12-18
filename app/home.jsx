import { motion } from "motion/react";
import {
  ArrowRight,
  Plus,
  Armchair,
  WashingMachine,
  BookOpen,
  Bike,
  Shirt,
  MonitorSmartphone,
  ArrowUpRight,
  Tag,
} from "lucide-react";
import Link from "next/link";
import { useShop, useData, Wait, selling, base } from "./state";
import { Cards } from "./cards";
import Guide from "./guide";
export function Categories({ full = false }) {
  const { cats } = useShop();
  return (
    <div className="categories">
      {cats.slice(0, full ? undefined : 6).map((x, i) => {
        const Icon =
          {
            Electronics: MonitorSmartphone,
            Furniture: Armchair,
            Vehicles: Bike,
            Fashion: Shirt,
            Books: BookOpen,
            Appliances: WashingMachine,
          }[x.name] || Tag;
        return (
          <Link key={x._id} href={"/listings?category=" + x._id}>
            {full ? (
              <img src={x.image} alt="" />
            ) : (
              <i>
                <Icon size={24} />
              </i>
            )}
            <div>
              {x.name}
              {full && <p>{x.description}</p>}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
export function Heading({ title, to, label }) {
  return (
    <div className="line">
      <h2>{title}</h2>
      <Link href={to}>
        {label} <ArrowRight size={17} />
      </Link>
    </div>
  );
}
export default function Home() {
  const { user } = useShop(),
    featured = useData("/listings?featured=1");
  const sell = !user
    ? "/register?sell=1"
    : selling(user)
      ? "/dashboard/seller/listings/create"
      : user.role === "user"
        ? "/dashboard/user/become-seller"
        : base(user);
  return (
    <main className="wrap home">
      <section className="heroBox">
        <div className="intro">
          <div className="eyebrow">
            <span /> Bangladesh’s community marketplace
          </div>
          <h1>
            Good finds.
            <br />
            <em>Better prices.</em>
          </h1>
          <p>
            Buy and sell pre-owned goods from people near you. Give great things
            a second life.
          </p>
          <div className="actions">
            <Link className="btn primary" href={sell}>
              <Plus size={19} />
              Start Selling
            </Link>
            <Link className="btn outlineBtn" href="/listings">
              Explore Listings <ArrowRight size={18} />
            </Link>
          </div>
        </div>
        <motion.div
          className="collage"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          aria-hidden
        >
          <svg viewBox="0 0 500 360">
            <path
              d="M26 270Q-20 360 133 316T406 320Q540 330 453 160T20 118"
              stroke="#65a894"
              strokeWidth="2"
              strokeDasharray="6 8"
              fill="none"
            />
          </svg>
          <div className="snap headphones">
            <img src="/1.jpg" alt="" />
          </div>
          <div className="snap couch">
            <img src="/10.jpg" alt="" />
          </div>
          <div className="snap camera">
            <img src="/11.jpg" alt="" />
          </div>
          <div className="sticker">
            Pre-loved
            <br />
            picks <span>♡</span>
          </div>
          <span className="star">✦</span>
          <span className="star second">✦</span>
        </motion.div>
      </section>
      <section>
        <Heading title="Popular Categories" label="View all" to="/categories" />
        <Categories />
      </section>
      <section>
        <Heading title="Featured Listings" label="Browse all" to="/listings" />
        <Wait {...featured}>
          <Cards items={featured.data?.items} />
        </Wait>
      </section>
      <Guide sell={sell} />
    </main>
  );
}
