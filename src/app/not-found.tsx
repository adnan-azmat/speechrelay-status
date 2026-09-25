import Link from "next/link";
import chrome from "@/design/site-chrome.module.css";

// A branded 404 in the shared chrome replaces Next's stock body, which also
// made a short page scroll (#232, following the other sites' #167 pages).
export default function NotFound() {
  return (
    <section aria-labelledby="not-found-heading">
      <h1 id="not-found-heading">That page does not exist</h1>
      <p>
        The address you followed is not one of this site&apos;s pages. The
        status page is on the home page.
      </p>
      <p className={chrome.actions}>
        <Link className={chrome.button} href="/">
          Back to the status page
        </Link>
      </p>
    </section>
  );
}
