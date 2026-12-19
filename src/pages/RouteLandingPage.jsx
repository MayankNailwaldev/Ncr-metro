import { useEffect } from "react";
import { ArrowLeft, ArrowRight, Clock3, MapPin, TrainFront } from "lucide-react";
import SiteInfoLinks from "../components/SiteInfoLinks";
import { getRelatedRoutes, getReverseRoute } from "../data/routePages";
import "./RouteLandingPage.css";

const operatorUrls = {
  DMRC: "https://delhimetrorail.com/",
  NMRC: "https://nmrcnoida.com/",
};

function RouteLandingPage({ route }) {
  const { journey } = route;
  const stops = journey.path;
  const relatedRoutes = getRelatedRoutes(route);
  const reverseRoute = getReverseRoute(route);
  const reverseHref = reverseRoute
    ? reverseRoute.path
    : `/?from=${encodeURIComponent(route.canonicalTo)}&to=${encodeURIComponent(route.canonicalFrom)}#planner`;
  const operators = [...new Set(route.lines.map((line) => line.operator))];
  const title = `${route.from} to ${route.to} Metro Route, Fare, Time and Interchange | NCRmetro`;
  const description = `Plan the ${route.from} to ${route.to} metro route: ${journey.stationCount} stations, about ${journey.estimatedMinutes} minutes, estimated fare ₹${route.fare}, line changes and station list.`;

  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", description);
    document.querySelector('meta[property="og:url"]')?.setAttribute("content", `https://ncrmetro.online${route.path}`);
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", `https://ncrmetro.online${route.path}`);
  }, [description, route.path, title]);

  return (
    <div className="route-page-shell">
      <header className="route-page-header">
        <a className="route-brand" href="/" aria-label="NCRmetro home">
          <TrainFront size={21} />
          <span>NCR<span>Metro</span></span>
        </a>
        <a className="route-home-link" href="/">Journey planner <ArrowRight size={15} /></a>
      </header>

      <main className="route-page-main">
        <nav className="route-breadcrumbs" aria-label="Breadcrumb">
          <a href="/">Home</a><span aria-hidden="true">/</span><span>{route.from} to {route.to}</span>
        </nav>

        <section className="route-page-hero">
          <p className="route-page-eyebrow">DELHI NCR METRO JOURNEY GUIDE</p>
          <h1>{route.from} to {route.to} Metro Route, Fare, Time and Interchange</h1>
          <p>
            Plan your journey from {route.from} to {route.to}. The route below is calculated from
            NCRmetro&apos;s station network; fares and travel times are estimates, not live service data.
          </p>
          <div className="route-page-stats">
            <div><TrainFront size={18} /><span><strong>{journey.stationCount}</strong> stations</span></div>
            <div><Clock3 size={18} /><span><strong>~{journey.estimatedMinutes} min</strong> estimated</span></div>
            <div><span className="route-rupee" aria-hidden="true">₹</span><span><strong>₹{route.fare}</strong> estimated fare</span></div>
          </div>
        </section>

        <section className="route-page-card">
          <h2>Route overview</h2>
          <dl className="route-overview-list">
            <div><dt>From</dt><dd>{route.from}{route.canonicalFrom !== route.from ? ` (${route.canonicalFrom})` : ""}</dd></div>
            <div><dt>To</dt><dd>{route.to}{route.canonicalTo !== route.to ? ` (${route.canonicalTo})` : ""}</dd></div>
            <div><dt>Metro line{route.lines.length === 1 ? "" : "s"}</dt><dd>{route.lines.map((line) => line.name).join(" → ")}</dd></div>
            <div><dt>Interchange{route.interchanges.length === 1 ? "" : "s"}</dt><dd>{route.interchanges.length ? route.interchanges.join(", ") : "No line change in the calculated route"}</dd></div>
            <div><dt>First and last train</dt><dd>Timetable information is not connected. Confirm the current first/last train with the operator before travelling.</dd></div>
          </dl>
          <div className="route-operator-links">
            {operators.map((operator) => (
              <a key={operator} href={operatorUrls[operator]} target="_blank" rel="noreferrer">
                Check {operator} official updates <ArrowRight size={14} />
              </a>
            ))}
          </div>
          <p className="route-estimate-note">
            Fare uses station count as a distance proxy, and journey time is estimated at about three
            minutes per rail stop plus five minutes per transfer. Actual fares, waits, service hours
            and delays can differ; check the official operator for current travel information.
          </p>
        </section>

        <section className="route-page-card">
          <h2>Stations from {route.from} to {route.to}</h2>
          <ol className="route-station-list">
            {stops.map((stop, index) => {
              const isInterchange = index > 0 && stop.lineId !== stops[index - 1].lineId;
              return (
                <li key={`${stop.lineId}-${stop.station}-${index}`}>
                  <span className="route-station-number">{index + 1}</span>
                  <span className="route-station-details">
                    <strong>{stop.station}</strong>
                    <small>{stop.lineName}{isInterchange ? " · change trains here" : ""}</small>
                  </span>
                  {index === 0 || index === stops.length - 1 ? <MapPin size={16} aria-hidden="true" /> : null}
                </li>
              );
            })}
          </ol>
        </section>

        <section className="route-page-card route-faq">
          <h2>Frequently asked questions</h2>
          <details>
            <summary>What is the fare from {route.from} to {route.to}?</summary>
            <p>The current route estimate is ₹{route.fare}. This is a planning estimate based on station count, not a quoted or official fare.</p>
          </details>
          <details>
            <summary>How long does the {route.from} to {route.to} metro take?</summary>
            <p>Allow about {journey.estimatedMinutes} minutes on this calculated route, plus any waiting or interchange time. Actual journey time varies with service conditions.</p>
          </details>
          <details>
            <summary>Where do I change metro lines?</summary>
            <p>{route.interchanges.length ? `The calculated route changes lines at ${route.interchanges.join(", ")}.` : "The calculated route stays on one line and does not require a line change."}</p>
          </details>
          <details>
            <summary>What are the first and last metro timings?</summary>
            <p>NCRmetro does not have verified live timetable data. Please check the operator links above for current first and last train timings.</p>
          </details>
        </section>

        <nav className="route-page-links" aria-label="Related metro routes">
          <a className="route-reverse-link" href={reverseHref}>
            <ArrowLeft size={16} /> Reverse journey: {route.to} to {route.from}
          </a>
          <h2>Related metro routes</h2>
          <ul>
            {relatedRoutes.map((related) => (
              <li key={related.path}><a href={related.path}>{related.from} to {related.to} Metro Route <ArrowRight size={14} /></a></li>
            ))}
          </ul>
        </nav>
      </main>

      <footer className="route-page-footer">
        <div className="route-footer-main">
          <a href="/">NCRmetro home and route planner</a>
          <span>Independent journey estimates. Not affiliated with DMRC or NMRC.</span>
        </div>
        <SiteInfoLinks />
      </footer>

    </div>
  );
}

export default RouteLandingPage;

