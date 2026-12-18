import { useData, useShop, Wait, cash, selling, date } from "./state";
import Orders from "./orders";
import Reviews from "./reviews";
function Chart({ name, rows, field = "count" }) {
  const max = Math.max(...rows.map((x) => x[field]), 1);
  return (
    <div className="panel">
      <h3>{name}</h3>
      {rows.length ? (
        rows.map((x) => (
          <div key={x._id} className="my-3">
            <div className="line">
              <small>{x._id}</small>
              <b>{field === "amount" ? cash(x[field]) : x[field]}</b>
            </div>
            <progress className="progress" max={max} value={x[field]} />
          </div>
        ))
      ) : (
        <p>No activity yet.</p>
      )}
    </div>
  );
}
export default function Overview({ transactions = false }) {
  const { user: u } = useShop(),
    result = useData("/analytics", true),
    data = result.data;
  return (
    <Wait {...result}>
      {data && (
        <>
          <div className="metrics">
            {Object.entries(data.stats).map(([k, v]) => (
              <div key={k} className="panel">
                {k}
                <h2>{["Revenue", "Spent"].includes(k) ? cash(v) : v}</h2>
              </div>
            ))}
          </div>
          {!transactions && (
            <>
              <div className="charts">
                {Object.entries(data.data).map(([k, v]) => (
                  <Chart key={k} name={k} rows={v} />
                ))}
                <Chart
                  name={
                    u.role === "user" ? "Monthly spending" : "Monthly revenue"
                  }
                  rows={data.data.Orders}
                  field="amount"
                />
              </div>
              {data.sellers && (
                <section>
                  <h2>Seller performance</h2>
                  {data.sellers.length ? (
                    data.sellers.map((s) => (
                      <div className="row panel" key={s._id}>
                        <strong>{s.name}</strong>
                        <span>{s.listings} listings</span>
                        <span>{s.orders} orders</span>
                        <b>{cash(s.revenue)}</b>
                      </div>
                    ))
                  ) : (
                    <p>No approved sellers yet.</p>
                  )}
                </section>
              )}
              <h2>Recent orders</h2>
              <Orders short mode={selling(u) ? "sales" : "orders"} />
              {u.role === "user" && (
                <>
                  <h2>Recent reviews</h2>
                  <Reviews short />
                </>
              )}
              <h2>Notifications</h2>
              {!u.notices.length && <p>You’re up to date.</p>}
              {u.notices.map((x) => (
                <p key={x._id}>
                  {date(x.createdAt)} · {x.message}
                </p>
              ))}
            </>
          )}
        </>
      )}
    </Wait>
  );
}
