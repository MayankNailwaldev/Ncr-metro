import { useEffect } from "react";
import SiteInfoLinks from "../components/SiteInfoLinks";
import "./InfoPage.css";

function InfoPage({ page }) {
  useEffect(() => {
    const pageUrl = `https://ncrmetro.online${page.path}`;
    document.title = page.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", page.description);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", page.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", page.description);
    document.querySelector('meta[property="og:url"]')?.setAttribute("content", pageUrl);
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", pageUrl);
  }, [page]);

  return (
    <div className="route-page-shell">
      <header className="route-page-header">
        <a className="route-brand" href="/" aria-label="NCRmetro home">
          <span>NCR<span>Metro</span></span>
        </a>
        <a className="route-home-link" href="/">Journey planner</a>
      </header>

      <main className="route-page-main info-page-main">
        <nav className="route-breadcrumbs" aria-label="Breadcrumb">
          <a href="/">Home</a><span aria-hidden="true">/</span><span>{page.heading}</span>
        </nav>
        <section className="route-page-hero">
          <p className="route-page-eyebrow">NCRMETRO INFORMATION</p>
          <h1>{page.heading}</h1>
          {page.updated && <p className="info-page-updated">Last updated: {page.updated}</p>}
          <p>{page.intro}</p>
          {page.email && (
            <a className="info-page-email" href={`mailto:${page.email}`}>{page.email}</a>
          )}
        </section>

        {page.sections.map((section) => (
          <section className="route-page-card info-page-card" key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            {section.links && (
              <ul>
                {section.links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} target="_blank" rel="noreferrer">{link.label}</a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </main>

      <footer className="route-page-footer info-page-footer">
        <div className="route-footer-main">
          <a href="/">NCRmetro home and route planner</a>
        </div>
        <SiteInfoLinks />
      </footer>
    </div>
  );
}

export default InfoPage;
