const express = require("express");
const indexRoutes = require("./routes/routes.index.js");
const expressLayouts = require("express-ejs-layouts");
const path = require("path");
const colorAPI = require("./routes/colorAPI");
const app = express();
const PORT = process.env.PORT || 4300;

// VIEW ENGINE SETUP
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.set("layout", "layout/dashboard");
app.use(expressLayouts);

// MIDDLEWARE
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// MAKE COMMON SITE LOCALS AVAILABLE IN ALL TEMPLATES
const SITE_URL = (
  process.env.SITE_URL || "https://binary-color-generator.vercel.app"
).replace(/\/+$/, "");

app.use((req, res, next) => {
  res.locals.currentYear = new Date().getFullYear();
  res.locals.siteUrl = SITE_URL;
  res.locals.googleSiteVerification =
    process.env.GOOGLE_SITE_VERIFICATION ||
    "WwUhAlTrxz28kvjPOCrhldPKTSJHLPS3-d0QSE7lZAU";
  next();
});

// API & PAGE ROUTES
app.use("/api", colorAPI);
app.use("/", indexRoutes);

// REDIRECT /dashboard → / (no standalone dashboard page exists)
app.get("/dashboard", (req, res) => res.redirect("/"));

// FALLBACK FOR UNDEFINED ROUTES
app.use((req, res) => {
  res.status(404).render("pages/404", {
    title: "Page Not Found | Binary Color Generator",
    description:
      "The requested page could not be found on Binary Color Generator. Return home or launch the interactive 24-bit binary color tool.",
    canonicalPath: "/",
    noindex: true,
    activePage: "home",
  });
});

// START SERVER
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}

    Press Ctrl+C to stop the server.
  `);
  });
}

module.exports = app;
