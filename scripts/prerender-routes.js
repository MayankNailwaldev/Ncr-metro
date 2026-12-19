import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

const root = process.cwd();
const outputDirectory = path.join(root, "dist");
const vite = await createServer({
  configFile: path.join(root, "vite.config.js"),
  server: { middlewareMode: true },
  appType: "custom",
});

try {
  const { routePages } = await vite.ssrLoadModule("/src/data/routePages.js");
  const { infoPageDefinitions } = await vite.ssrLoadModule("/src/data/infoPages.js");
  const { default: InfoPage } = await vite.ssrLoadModule("/src/pages/InfoPage.jsx");
  const { default: RouteLandingPage } = await vite.ssrLoadModule("/src/pages/RouteLandingPage.jsx");
  const template = await readFile(path.join(outputDirectory, "index.html"), "utf8");

  for (const route of routePages) {
    const title = `${route.from} to ${route.to} Metro Route, Fare, Time and Interchange | NCRmetro`;
    const description = `Plan the ${route.from} to ${route.to} metro route: ${route.journey.stationCount} stations, about ${route.journey.estimatedMinutes} minutes, estimated fare ₹${route.fare}, line changes and station list.`;
    const markup = renderToStaticMarkup(React.createElement(RouteLandingPage, { route }));
    await writePage(template, route.slug, route.path, title, description, markup);
  }

  for (const page of infoPageDefinitions) {
    const markup = renderToStaticMarkup(React.createElement(InfoPage, { page }));
    await writePage(template, page.slug, page.path, page.title, page.description, markup);
  }

  const sitemapUrls = [
    "https://ncrmetro.online/",
    ...routePages.map((route) => `https://ncrmetro.online${route.path}`),
    ...infoPageDefinitions.map((page) => `https://ncrmetro.online${page.path}`),
  ];
  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemapUrls.map((url) => `  <url><loc>${url}</loc></url>`),
    "</urlset>",
    "",
  ].join("\n");
  await writeFile(path.join(outputDirectory, "sitemap.xml"), sitemap);
  console.log(`Prerendered ${routePages.length} route pages and ${infoPageDefinitions.length} information pages.`);
} finally {
  await vite.close();
}

async function writePage(template, slug, pagePath, title, description, markup) {
  const pageUrl = `https://ncrmetro.online${pagePath}`;
  const html = template
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${escapeHtml(description)}" />`)
    .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${escapeHtml(title)}" />`)
    .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${escapeHtml(description)}" />`)
    .replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${pageUrl}" />`)
    .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${pageUrl}" />`)
    .replace('<div id="root"></div>', `<div id="root">${markup}</div>`);
  const pageDirectory = path.join(outputDirectory, slug);
  await mkdir(pageDirectory, { recursive: true });
  await writeFile(path.join(pageDirectory, "index.html"), html);
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
