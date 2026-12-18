import Link from "next/link";
export function Failure({ denied = false }) {
  return (
    <div className="panel narrow">
      <h1>{denied ? "Access denied" : "404 · Page not found"}</h1>
      <p>
        {denied
          ? "This account does not have access to this page."
          : "This page is unavailable."}
      </p>
      <Link className="btn primary" href="/">
        Return home
      </Link>
    </div>
  );
}
export function Info({ slug }) {
  return (
    <div className="narrow panel">
      {
        {
          about: (
            <>
              <h1>About Bechedaw</h1>
              <p>
                We help people across Bangladesh give useful things a second
                life. Discover items nearby, shop from verified sellers and
                leave a review after delivery.
              </p>
              <Link href="/listings">Browse listings →</Link>
            </>
          ),
          contact: (
            <>
              <h1>Contact us</h1>
              <p>
                To request a refund, open your order in the dashboard. For a
                seller application, check your latest decision and
                notifications.
              </p>
              <Link href="/dashboard">Open dashboard</Link>
              <p>
                For technical problems, use our public issue tracker. Keep order
                numbers, identity documents and personal details private.
              </p>
              <a href="https://github.com/Turzo007se/bechedaw-client/issues/new">
                Report a site issue on GitHub
              </a>
              <p>Dhaka, Bangladesh</p>
            </>
          ),
          terms: (
            <>
              <h1>Marketplace terms</h1>
              <p>
                Only list items you own. Describe wear accurately and use your
                own product photos. We review listings before publication and
                may remove misleading offers.
              </p>
              <p>
                Use checkout for payment. Confirm delivery after receiving the
                item and request a refund from the order page if there is a
                problem. Leave honest feedback.
              </p>
            </>
          ),
        }[slug]
      }
    </div>
  );
}
