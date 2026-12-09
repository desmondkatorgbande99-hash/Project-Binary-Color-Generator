// controllers/colorController.js
// Handles HTTP requests and responses for the Binary Color Generator

const path = require("path");
const colorService = require("../services/colorService");

const SITE_URL = (
  process.env.SITE_URL || "https://binary-color-generator.vercel.app"
).replace(/\/+$/, "");

const APP_DESCRIPTION =
  "The Binary Color Generator is an interactive web tool that converts 8-bit binary channels and color names into live 24-bit RGB previews and HEX codes.";

// ============ PAGE ROUTE HANDLERS ============

/**
 * Render the home page
 */
function getHomePage(req, res) {
  res.render("pages/home", {
    title: "Binary Color Generator",
    description: APP_DESCRIPTION,
    canonicalPath: "/",
    activePage: "home",
  });
}

/* Render the color generator page (embeds the existing public/index.html functionality) */
function getGeneratorPage(req, res) {
  res.render("pages/color-generator", {
    title: "Color Generator | Binary Color Generator",
    description: APP_DESCRIPTION,
    canonicalPath: "/generator",
    activePage: "generator",
  });
}

/* Render the about page */
function getAboutPage(req, res) {
  res.render("pages/about", {
    title: "About | Binary Color Generator",
    description: APP_DESCRIPTION,
    canonicalPath: "/about",
    activePage: "about",
  });
}

function getDashboardPage(req, res) {
  res.render("pages/home", {
    title: "Binary Color Generator",
    description: APP_DESCRIPTION,
    canonicalPath: "/",
    activePage: "dashboard",
    error: null,
    colorData: null,
  });
}

/* Serve XML sitemap for search engines */
function getSitemapXml(req, res) {
  const pages = [
    { path: "/", changefreq: "weekly", priority: "1.0" },
    { path: "/generator", changefreq: "weekly", priority: "0.9" },
    { path: "/about", changefreq: "monthly", priority: "0.8" },
  ];
  const lastmod = "2026-12-09";
  const urls = pages
    .map(
      (p) => `  <url>
    <loc>${SITE_URL}${p.path}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`
    )
    .join("\n");

  res.type("application/xml; charset=utf-8").send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
  );
}

/* Serve robots.txt for search engine crawlers */
function getRobotsTxt(req, res) {
  res
    .type("text/plain; charset=utf-8")
    .send(
      `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
    );
}

/* Serve the original standalone app */
function getOriginalApp(req, res) {
  res.sendFile(path.join(__dirname, "../public", "index.html"));
}

// ============ API ROUTE HANDLERS ============

/**
 * Generate color from binary input
 * POST /api/generate-color
 * Body: { red: "11111111", green: "00000000", blue: "00000000" }
 */
function generateColorFromBinary(req, res) {
  const { red, green, blue } = req.body;

  // Validate required fields
  if (!red || !green || !blue) {
    return res.status(400).json({
      error: "Missing required fields: red, green, blue are required.",
    });
  }

  const result = colorService.generateFromBinary(red, green, blue);

  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }

  return res.json(result.data);
}

/**
 * Generate color from color name
 * POST /api/color-from-name
 * Body: { name: "coral" }
 */
function generateColorFromName(req, res) {
  const { name } = req.body;

  if (!name || typeof name !== "string") {
    return res.status(400).json({ error: "A color name string is required." });
  }

  const result = colorService.generateFromName(name);

  if (!result.success) {
    return res.status(404).json({ error: result.error });
  }

  return res.json(result.data);
}

/**
 * Health check endpoint
 * GET /api/health
 */
function healthCheck(req, res) {
  res.json({
    status: "ok",
    message: "Binary Color Generator API is running.",
    timestamp: new Date().toISOString(),
    endpoints: {
      generateColor: "POST /api/generate-color",
      generateFromName: "POST /api/color-from-name",
      health: "GET /api/health",
    },
  });
}

/**
 * Get available color names list
 * GET /api/colors
 */
function getColorList(req, res) {
  const colors = colorService.getAvailableColors();
  res.json({
    count: colors.length,
    colors: colors,
  });
}

module.exports = {
  // Page handlers
  getHomePage,
  getGeneratorPage,
  getAboutPage,
  getDashboardPage,
  getOriginalApp,
  getSitemapXml,
  getRobotsTxt,
  // API handlers
  generateColorFromBinary,
  generateColorFromName,
  healthCheck,
  getColorList,
};
