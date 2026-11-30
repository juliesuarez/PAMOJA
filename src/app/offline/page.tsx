import Link from "next/link";

export default function OfflinePage() {
  return (
    <div className="container fan page">
      <h1>Offline</h1>
      <p className="muted">
        This page has not been saved on this device yet. Open it once while online, then try again.
      </p>
      <Link className="button primary" href="/register/">
        Open registration
      </Link>
    </div>
  );
}
