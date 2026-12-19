import { useEffect, useState } from "react";
import {
  ArrowDownUp,
  ArrowRight,
  BookOpen,
  Building2,
  Clock3,
  ExternalLink,
  Landmark,
  Mail,
  MapPin,
  Menu,
  Navigation,
  Newspaper,
  Search,
  ShoppingBag,
  TreePine,
  Sparkles,
  TrainFront,
  X,
} from "lucide-react";
import "./data/validateMetroData";
import { stations } from "./data/stations";
import { metroLines } from "./data/metroLines";
import { places } from "./data/places";
import { metroArticles } from "./data/metroArticles";
import { findRoute } from "./utils/routeFinder";
import { estimateFare } from "./utils/fareCalculator";
import InstallAppButton from "./components/InstallAppButton";
import SiteInfoLinks from "./components/SiteInfoLinks";
import RouteLandingPage from "./pages/RouteLandingPage";
import InfoPage from "./pages/InfoPage";
import { getRouteByPath, routePages } from "./data/routePages";
import { getInfoPageByPath } from "./data/infoPages";
import "./App.css";

const delhiTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});
const delhiYearFormatter = new Intl.DateTimeFormat("en-IN", {
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

const stationByName = new Map(
  stations.map((station) => [station.name, station])
);
const stationNamesByLowerCase = new Map(
  stations.map((station) => [station.name.toLocaleLowerCase(), station.name])
);

const operatorInfo = {
  DMRC: { label: "DMRC", url: "https://delhimetrorail.com/" },
  NMRC: { label: "NMRC", url: "https://nmrcnoida.com/" },
};

const placeCategories = ["All", "Heritage", "Spiritual", "Markets", "Parks", "Culture"];
const placeCategoryIcons = {
  Heritage: Landmark,
  Spiritual: Sparkles,
  Markets: ShoppingBag,
  Parks: TreePine,
  Culture: Building2,
};
const placeCategoryColors = {
  Heritage: "#b86b36",
  Spiritual: "#8a65b5",
  Markets: "#197f79",
  Parks: "#39845a",
  Culture: "#4b72a4",
};

const lineColors = {
  yellow: "#e5aa00",
  aqua: "#079e9a",
  red: "#e34646",
  "blue-main": "#2678c8",
  "blue-vaishali": "#2678c8",
  "green-main": "#279b58",
  "green-kirti-nagar": "#279b58",
  violet: "#8052b5",
  "pink-ring": "#db5f9a",
  "pink-shiv-vihar": "#db5f9a",
  "magenta-main": "#c23ab1",
  "magenta-north": "#c23ab1",
  grey: "#697586",
  "airport-express": "#e67e22",
};

const quickJourneys = [
  { from: "Rajiv Chowk", to: "New Delhi", label: "Rajiv Chowk to New Delhi" },
  { from: "Botanical Garden", to: "Hauz Khas", label: "Botanical Garden to Hauz Khas" },
  { from: "Kashmere Gate", to: "AIIMS", label: "Kashmere Gate to AIIMS" },
];

function HomePage() {
  const initialParams = new URLSearchParams(window.location.search);
  const initialFrom = stationNamesByLowerCase.get(initialParams.get("from")?.trim().toLocaleLowerCase()) || "";
  const initialTo = stationNamesByLowerCase.get(initialParams.get("to")?.trim().toLocaleLowerCase()) || "";
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  const [journey, setJourney] = useState(() => (
    initialFrom && initialTo ? findRoute(initialFrom, initialTo) : null
  ));
  const [message, setMessage] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [showAllLines, setShowAllLines] = useState(false);
  const [placeQuery, setPlaceQuery] = useState("");
  const [placeCategory, setPlaceCategory] = useState("All");
  const [currentTime, setCurrentTime] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setCurrentTime(new Date()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const planJourney = (origin, destination) => {
    const canonicalFrom = stationNamesByLowerCase.get(origin.trim().toLocaleLowerCase());
    const canonicalTo = stationNamesByLowerCase.get(destination.trim().toLocaleLowerCase());

    if (!canonicalFrom || !canonicalTo) {
      setJourney(null);
      setMessage(
        !canonicalFrom && !canonicalTo
          ? "Choose a starting station and destination from the suggestions."
          : !canonicalFrom
            ? "Choose a valid starting station from the suggestions."
            : "Choose a valid destination from the suggestions."
      );
      return;
    }

    setFrom(canonicalFrom);
    setTo(canonicalTo);
    setJourney(findRoute(canonicalFrom, canonicalTo));
    setMessage("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    planJourney(from, to);
  };

  const setQuickJourney = (route) => {
    setFrom(route.from);
    setTo(route.to);
    planJourney(route.from, route.to);
  };

  const selectMapStation = (stationName) => {
    if (from && !to) {
      setTo(stationName);
      planJourney(from, stationName);
      return;
    }

    setFrom(stationName);
    setTo("");
    setJourney(null);
    setMessage("");
  };

  const clearJourney = () => {
    setFrom("");
    setTo("");
    setJourney(null);
    setMessage("");
  };

  const visibleLines = showAllLines ? metroLines : metroLines.slice(0, 6);
  const visiblePlaces = places.filter((place) => {
    const matchesCategory = placeCategory === "All" || place.category === placeCategory;
    const searchableText = `${place.name} ${place.area} ${place.station} ${place.description}`.toLocaleLowerCase();
    return matchesCategory && searchableText.includes(placeQuery.trim().toLocaleLowerCase());
  });
  const journeyOperators = journey?.found
    ? Array.from(new Set(
      journey.path
        .map((stop) => metroLines.find((line) => line.id === stop.lineId)?.operator)
        .filter(Boolean)
    ))
    : [];
  const delhiTime = delhiTimeFormatter.format(currentTime);

  return (
    <div className="site-shell">
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#home" aria-label="NCR Metro home">
            <span className="brand-mark"><TrainFront size={22} strokeWidth={2.4} /></span>
            <span>NCR<span className="brand-light">Metro</span></span>
          </a>

          <button
            className="mobile-menu-toggle"
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>

          <nav className={`main-nav${menuOpen ? " is-open" : ""}`} aria-label="Main navigation">
            <a href="#planner" onClick={() => setMenuOpen(false)}>Journey planner</a>
            <a href="#map" onClick={() => setMenuOpen(false)}>Network map</a>
            <a href="#places" onClick={() => setMenuOpen(false)}>Places to visit</a>
            <a href="#journal" onClick={() => setMenuOpen(false)}>Metro journal</a>
            <a href="/about" onClick={() => setMenuOpen(false)}>About</a>
            <InstallAppButton />
            <a className="nav-cta" href="#planner" onClick={() => setMenuOpen(false)}>
              Plan a trip <ArrowRight size={15} />
            </a>
          </nav>
        </div>
      </header>

      <main id="home">
        <section className="planner-section" id="planner">
          <div className="section-heading">
            <div>
              <p className="eyebrow section-eyebrow">YOUR NEXT RIDE</p>
              <h1>Where are you headed?</h1>
              <p>Pick your stations and we’ll map out the way.</p>
            </div>
            <div className="clock-chip" aria-label={`Delhi time ${delhiTime} IST`}>
              <Clock3 size={16} />
              <span>{delhiTime}</span>
              <span className="clock-label">Delhi · IST</span>
            </div>
          </div>

          <div className="planner-card">
            <form onSubmit={handleSubmit}>
              <div className="station-fields">
                <label className="station-field">
                  <span className="field-label"><span className="field-dot origin-dot" /> FROM</span>
                  <span className="input-wrap">
                    <MapPin size={18} />
                    <input
                      list="metro-stations"
                      value={from}
                      onChange={(event) => {
                        setFrom(event.target.value);
                        setJourney(null);
                        setMessage("");
                      }}
                      placeholder="Choose a station"
                      autoComplete="off"
                      aria-label="Starting station"
                    />
                  </span>
                </label>

                <button
                  type="button"
                  className="swap-button"
                  aria-label="Swap starting station and destination"
                  onClick={() => {
                    setFrom(to);
                    setTo(from);
                    setJourney(null);
                    setMessage("");
                  }}
                >
                  <ArrowDownUp size={18} />
                </button>

                <label className="station-field">
                  <span className="field-label"><span className="field-dot destination-dot" /> TO</span>
                  <span className="input-wrap">
                    <MapPin size={18} />
                    <input
                      list="metro-stations"
                      value={to}
                      onChange={(event) => {
                        setTo(event.target.value);
                        setJourney(null);
                        setMessage("");
                      }}
                      placeholder="Choose a destination"
                      autoComplete="off"
                      aria-label="Destination station"
                    />
                  </span>
                </label>
              </div>

              <datalist id="metro-stations">
                {stations.map((station) => (
                  <option key={station.id} value={station.name}>
                    {station.lines.join(", ")}
                  </option>
                ))}
              </datalist>

              <div className="planner-actions">
                <button className="primary-button" type="submit">
                  <Search size={17} /> Find my route
                </button>
                <button className="clear-button" type="button" onClick={clearJourney}>Clear</button>
              </div>
            </form>

            {message && <p className="form-message" role="alert">{message}</p>}

            {!journey && !message && (
              <div className="quick-journeys">
                <span>Popular trips</span>
                {quickJourneys.map((route) => (
                  <button key={route.label} type="button" onClick={() => setQuickJourney(route)}>
                    {route.from} <ArrowRight size={13} /> {route.to}
                  </button>
                ))}
              </div>
            )}

            {journey && (
              <section className="route-result" aria-live="polite" aria-label="Journey route">
                <div className="result-heading">
                  <div>
                    <p className="eyebrow section-eyebrow">{journey.found ? "YOUR ROUTE" : "ROUTE UPDATE"}</p>
                    <h3>{journey.found ? `${from} to ${to}` : "No route found"}</h3>
                  </div>
                  <button className="result-clear" type="button" onClick={clearJourney} aria-label="Clear route result">
                    <X size={18} />
                  </button>
                </div>

                <p className={`route-message${journey.found ? "" : " route-error"}`}>{journey.message}</p>

                {journey.found && (
                  <>
                    {journey.path.length > 0 ? (
                      <div className="journey-summary">
                        <div><span>STATIONS</span><strong>{new Set(journey.path.map((stop) => stop.station)).size}</strong></div>
                        <div><span>TRANSFERS</span><strong>{journey.transfers}</strong></div>
                        <div><span>EST. TIME</span><strong>~{journey.estimatedMinutes}<small> min</small></strong></div>
                        <div><span>EST. FARE</span><strong>₹{estimateFare(journey.stationCount)}<small> est.</small></strong></div>
                      </div>
                    ) : (
                      <div className="already-there">You’re already at your destination. No ride needed.</div>
                    )}

                    {journey.path.length > 0 && (
                      <>
                        <h4 className="route-list-heading">Your journey, step by step</h4>
                        <ol className="route-list">
                          {journey.path.map((item, index) => {
                            const color = lineColors[item.lineId] || "#2678c8";
                            const isLast = index === journey.path.length - 1;
                            return (
                              <li className="route-step" key={`${item.lineId}-${item.station}-${index}`}>
                                <span className="route-marker-column" aria-hidden="true">
                                  <span className="route-marker" style={{ borderColor: color }} />
                                  {!isLast && <span className="route-connector" style={{ backgroundColor: color }} />}
                                </span>
                                <div className="route-step-content">
                                  <strong>{item.station}</strong>
                                  <span className="route-line-name" style={{ color }}>{item.lineName}</span>
                                  {item.connectionType === "walkway" && (
                                    <span className="walkway-note">Walkway transfer: {item.connectionName || "follow station signs"}</span>
                                  )}
                                  {item.connectionType === "same-station" && (
                                    <span className="transfer-note">Change trains at this station</span>
                                  )}
                                </div>
                              </li>
                            );
                          })}
                        </ol>
                      </>
                    )}
                    <div className="operator-links">
                      <span>Check current operator information:</span>
                      {journeyOperators.map((operator) => {
                        const info = operatorInfo[operator];
                        return info ? (
                          <a key={operator} href={info.url} target="_blank" rel="noreferrer">
                            {info.label} official site <ExternalLink size={13} />
                          </a>
                        ) : null;
                      })}
                      <small>
                        Budget estimates only: about 3 minutes per rail stop plus 5 per transfer. Fare uses stop count as a distance proxy; actual fares, waits, and delays vary.
                      </small>
                    </div>
                  </>
                )}
              </section>
            )}
          </div>

          <p className="live-data-note">
            <span className="status-dot" />
            Routes calculate instantly from the included network map. Live train timings and service alerts aren’t connected.
          </p>
        </section>

        <section className="hero-section">
          <div className="hero-grid">
            <div className="hero-copy">
              <div className="eyebrow"><span className="eyebrow-dot" /> YOUR CITY, CONNECTED</div>
              <h2>Every journey<br />starts <span>here.</span></h2>
              <p className="hero-description">
                Plan a smoother ride across Delhi NCR. Find your route, check transfers,
                and explore every line across the network.
              </p>
              <a className="hero-link" href="#planner">
                Plan your journey <ArrowRight size={17} />
              </a>
              <div className="hero-footnote">
                <span className="hero-footnote-icon"><Navigation size={15} /></span>
                Routes across Delhi, Noida, Ghaziabad and Gurugram
              </div>
            </div>

            <aside className="network-card" aria-label="Network overview">
              <div className="network-card-top">
                <div>
                  <p className="card-kicker">THE NCR NETWORK</p>
                  <h3>One region.<br />Many connections.</h3>
                </div>
                <span className="network-icon"><TrainFront size={23} /></span>
              </div>
              <div className="network-stats">
                <div><strong>{metroLines.length}</strong><span>metro lines</span></div>
                <div><strong>{stations.length}+</strong><span>stations to explore</span></div>
              </div>
              <div className="network-lines" aria-hidden="true">
                {["#e5aa00", "#2678c8", "#e34646", "#279b58", "#8052b5", "#db5f9a", "#c23ab1", "#079e9a"].map((color, index) => (
                  <i key={index} style={{ backgroundColor: color }} />
                ))}
              </div>
              <p className="network-card-note">A simple guide to getting around Delhi NCR.</p>
            </aside>
          </div>
          <div className="welcome-train-stage">
            <p className="welcome-greeting">Welcome aboard <strong>NCRmetro</strong></p>
            <div className="welcome-track" aria-hidden="true" />
            <div className="welcome-train" aria-hidden="true">
              <div className="welcome-train-car">
                <i className="welcome-train-window" />
                <i className="welcome-train-window" />
                <i className="welcome-train-window" />
                <span>WELCOME ABOARD</span>
              </div>
              <div className="welcome-train-cab" />
            </div>
          </div>
          <div className="hero-orb hero-orb-one" aria-hidden="true" />
          <div className="hero-orb hero-orb-two" aria-hidden="true" />
        </section>

        <section className="network-section" id="network">
          <div className="section-heading network-heading">
            <div>
              <p className="eyebrow section-eyebrow">DELHI NCR TRANSIT</p>
              <h2>Explore the metro network.</h2>
              <p>Select any two stations on the map to plan a journey.</p>
            </div>
            <a className="text-link" href="#planner">Plan a route <ArrowRight size={16} /></a>
          </div>

          <div className="metro-map" id="map">
            <div className="metro-map-heading">
              <div>
                <span className="map-kicker">SCHEMATIC NETWORK MAP</span>
                <h3>All lines. One map.</h3>
                <p>{metroLines.length} lines · {stations.length} distinct stations · tap a station to plan</p>
              </div>
              <span className="map-legend"><i /> Interchange</span>
            </div>
            <div className="map-lines">
              {metroLines.map((line) => {
                const color = lineColors[line.id] || "#2678c8";
                return (
                  <div className="map-line-row" key={line.id}>
                    <div className="map-line-label">
                      <span className="map-line-swatch" style={{ backgroundColor: color }} />
                      <span className="map-line-name">{line.name}</span>
                      <span className="map-operator">{line.operator}</span>
                    </div>
                    <div className="map-track-scroll" aria-label={`${line.name} stations`}>
                      <div className="map-stations" style={{ "--line-color": color }}>
                        {line.stations.map((stationName, index) => {
                          const isInterchange = stationByName.get(stationName)?.interchange;
                          return (
                            <button
                              className={`map-station${isInterchange ? " is-interchange" : ""}`}
                              type="button"
                              key={`${line.id}-${stationName}-${index}`}
                              aria-label={`${stationName}${isInterchange ? ", interchange" : ""} on ${line.name}`}
                              title={`${stationName}${isInterchange ? " · interchange" : ""}`}
                              onClick={() => selectMapStation(stationName)}
                            >
                              <span className="map-station-dot" />
                              <span className="map-station-name">{stationName}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="map-disclaimer">
              Schematic based on this site’s station dataset; check official operator maps for service changes and extensions.
            </p>
          </div>

          <div className="line-directory-heading">
            <h3>Line directory</h3>
            <p>Operators and station counts for each route.</p>
          </div>
          <div className="line-grid">
            {visibleLines.map((line) => {
              const color = lineColors[line.id] || "#2678c8";
              return (
                <article className="line-card" key={line.id}>
                  <div className="line-card-accent" style={{ backgroundColor: color }} />
                  <div className="line-card-heading">
                    <span className="line-dot" style={{ backgroundColor: color }} />
                    <span>{line.operator}</span>
                  </div>
                  <h3>{line.name}</h3>
                  <p>{line.stations.length} stations on this route</p>
                  <a href="#planner" aria-label={`Plan a trip on or near the ${line.name}`}>
                    Explore route <ArrowRight size={15} />
                  </a>
                </article>
              );
            })}
          </div>
          {metroLines.length > 6 && (
            <button className="show-lines-button" type="button" onClick={() => setShowAllLines((show) => !show)}>
              {showAllLines ? "Show fewer lines" : `See all ${metroLines.length} lines`}
              <ArrowRight className={showAllLines ? "arrow-up" : ""} size={16} />
            </button>
          )}
        </section>

        <section className="places-section" id="places">
          <div className="places-heading">
            <div>
              <p className="eyebrow section-eyebrow">GO BEYOND THE PLATFORM</p>
              <h2>Delhi is closer by metro.</h2>
              <p>Find popular landmarks, markets and green spaces with a nearby metro stop.</p>
            </div>
            <span className="places-count">{visiblePlaces.length} places</span>
          </div>

          <div className="places-toolbar">
            <label className="places-search">
              <Search size={18} aria-hidden="true" />
              <input
                type="search"
                value={placeQuery}
                onChange={(event) => setPlaceQuery(event.target.value)}
                placeholder="Search a place, area or station"
                aria-label="Search places to visit"
              />
            </label>
            <div className="place-categories" aria-label="Filter places by category">
              {placeCategories.map((category) => (
                <button
                  type="button"
                  className={placeCategory === category ? "is-active" : ""}
                  aria-pressed={placeCategory === category}
                  key={category}
                  onClick={() => setPlaceCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {visiblePlaces.length > 0 ? (
            <div className="places-grid">
              {visiblePlaces.map((place) => {
                const CategoryIcon = placeCategoryIcons[place.category] || MapPin;
                const station = stationByName.get(place.station);
                const color = placeCategoryColors[place.category] || "#0d7188";
                return (
                  <article className="place-card" key={place.name}>
                    <figure className="place-photo">
                      <img
                        src={place.photo.src}
                        alt={place.photo.alt}
                        loading="lazy"
                        decoding="async"
                      />
                      <figcaption>
                        Photo by{" "}
                        <a href={place.photo.source} target="_blank" rel="noreferrer">
                          {place.photo.creator}
                        </a>
                        {" · "}
                        <a href={place.photo.licenseUrl} target="_blank" rel="noreferrer">
                          {place.photo.license}
                        </a>
                      </figcaption>
                    </figure>
                    <div className="place-card-top">
                      <span className="place-icon" style={{ "--place-color": color }}>
                        <CategoryIcon size={20} aria-hidden="true" />
                      </span>
                      <span className="place-category">{place.category}</span>
                    </div>
                    <p className="place-area">{place.area}</p>
                    <h3>{place.name}</h3>
                    <p className="place-description">{place.description}</p>
                    <div className="place-station">
                      <MapPin size={16} aria-hidden="true" />
                      <div>
                        <span>Nearby metro station</span>
                        <strong>{place.station}</strong>
                        <small>{station?.lines.join(" · ") || "Check local metro connections"}</small>
                      </div>
                    </div>
                    <a
                      className="place-plan"
                      href="#planner"
                      onClick={() => {
                        setTo(place.station);
                        setJourney(null);
                        setMessage("");
                      }}
                    >
                      Set as destination <ArrowRight size={15} aria-hidden="true" />
                    </a>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="places-empty" role="status">No places found. Try another search or category.</p>
          )}

          <p className="places-note">
            Nearby stations are suggested for trip planning; walking routes and distances can vary. Check local access before travelling.
          </p>
        </section>

        <section className="journal-section" id="journal">
          <div className="journal-heading">
            <div>
              <p className="eyebrow section-eyebrow">NCRMETRO JOURNAL</p>
              <h2>Delhi Metro news &amp; guides.</h2>
              <p>Current headlines and practical reads for travelling around the network.</p>
            </div>
          </div>

          <div className="journal-news">
            <span className="journal-news-icon"><Newspaper size={22} aria-hidden="true" /></span>
            <div className="journal-news-copy">
              <span className="journal-news-label">LATEST HEADLINES · PAST 7 DAYS</span>
              <h3>What’s new on the Delhi Metro?</h3>
              <p>Browse current coverage from news publishers. For service changes, confirm details with DMRC.</p>
            </div>
            <a
              className="journal-news-link"
              href="https://news.google.com/search?q=Delhi+Metro+when%3A7d&hl=en-IN&gl=IN&ceid=IN%3Aen"
              target="_blank"
              rel="noreferrer"
            >
              Latest headlines <ExternalLink size={15} aria-hidden="true" />
            </a>
          </div>

          <div className="journal-official-links">
            Official information:
            <a href="https://delhimetrorail.com/" target="_blank" rel="noreferrer">
              DMRC website <ExternalLink size={12} aria-hidden="true" />
            </a>
            <a href="https://new.delhimetrorail.com/en/map" target="_blank" rel="noreferrer">
              Official network map <ExternalLink size={12} aria-hidden="true" />
            </a>
          </div>

          <div className="journal-grid">
            {metroArticles.map((article) => (
              <article className="journal-card" key={article.id}>
                <div className="journal-card-meta">
                  <span>{article.category}</span>
                  <small>{article.readTime}</small>
                </div>
                <span className="journal-card-icon"><BookOpen size={19} aria-hidden="true" /></span>
                <h3>{article.title}</h3>
                <p className="journal-card-summary">{article.summary}</p>
                <details className="journal-readmore">
                  <summary>Read article <ArrowRight size={14} aria-hidden="true" /></summary>
                  <div>
                    {article.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  </div>
                </details>
              </article>
            ))}
          </div>

          <p className="journal-note">
            Headlines open on Google News and link to their publishers. NCRmetro does not host news stories; always verify operational updates with the official operator.
          </p>
        </section>

        <section className="help-banner">
          <div className="help-icon"><TrainFront size={24} /></div>
          <div>
            <h2>Ready to get moving?</h2>
            <p>Choose your stations and find a way across the NCR network.</p>
          </div>
          <a href="#planner">Start planning <ArrowRight size={16} /></a>
        </section>

        <section className="route-directory-section" aria-labelledby="route-directory-title">
          <div>
            <p className="eyebrow section-eyebrow">POPULAR JOURNEYS</p>
            <h2 id="route-directory-title">Delhi NCR Metro Routes</h2>
            <p>Browse station-to-station guides with route stops, estimated fares and line changes.</p>
          </div>
          <ul>
            {routePages.map((route) => (
              <li key={route.path}>
                <a href={route.path}>{route.from} to {route.to} Metro Route <ArrowRight size={14} /></a>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="site-footer">
        <div className="about-inner">
          <div className="about-intro">
            <p className="about-eyebrow">ABOUT NCRMETRO</p>
            <h2>About NCRmetro</h2>
            <p className="about-tagline">Your City. Your Metro. Your Journey.</p>
            <p>
              Welcome to <strong>NCRmetro</strong>, a smart and user-friendly platform designed to make travelling across the Delhi NCR Metro network easier, faster and more convenient.
            </p>
            <p>
              I&apos;m <strong>Mayank Nailwal</strong>, the creator of NCRmetro. I started this project with a vision to simplify metro travel by bringing essential journey information and useful travel tools together in one place.
            </p>
          </div>

          <div className="about-grid">
            <section className="about-card about-offers">
              <h3>What NCRmetro Offers</h3>
              <ul>
                <li><strong>Smart Route Finder:</strong> Find convenient metro routes between your starting point and destination.</li>
                <li><strong>Fare Calculator:</strong> Calculate estimated metro journey fares.</li>
                <li><strong>Metro Stations:</strong> Explore stations and metro lines across the network.</li>
                <li><strong>Interchange Information:</strong> Find where to switch between different metro lines.</li>
                <li><strong>Easy Journey Planning:</strong> Get useful information to plan your metro journey.</li>
              </ul>
            </section>

            <section className="about-card">
              <h3>Our Mission</h3>
              <p>Our mission is to make metro travel across Delhi NCR smarter, simpler and more accessible for everyone.</p>
            </section>

            <section className="about-card">
              <h3>Meet the Creator</h3>
              <p className="creator-name">Mayank Nailwal</p>
              <p className="creator-role">Founder &amp; Developer – NCRmetro</p>
              <p>I believe technology should make everyday life easier. NCRmetro is my initiative to create a useful digital platform for millions of metro commuters.</p>
            </section>

            <section className="about-card about-contact">
              <div>
                <h3>Contact Us</h3>
                <p>Have suggestions, feedback or questions? I&apos;d love to hear from you.</p>
              </div>
              <a className="contact-email" href="mailto:mayanknailwal6@gmail.com">
                <Mail size={15} /> mayanknailwal6@gmail.com
              </a>
            </section>
          </div>

          <p className="about-signoff">NCRmetro – Connecting People, Simplifying Journeys.</p>
        </div>

        <div className="site-info-nav-wrap">
          <SiteInfoLinks />
        </div>

        <div className="footer-bottom">
          <div className="footer-bottom-inner">
            <a className="brand footer-brand" href="#home">
              <span className="brand-mark"><TrainFront size={20} /></span>
              <span>NCR<span className="brand-light">Metro</span></span>
            </a>
            <span className="footer-disclaimer">Independent project, not affiliated with DMRC, NMRC or NCRTC.</span>
            <span className="footer-copy">© {delhiYearFormatter.format(currentTime)} NCRmetro</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function App() {
  const route = getRouteByPath(window.location.pathname);
  const infoPage = getInfoPageByPath(window.location.pathname);
  if (route) return <RouteLandingPage route={route} />;
  if (infoPage) return <InfoPage page={infoPage} />;
  return <HomePage />;
}

export default App;
