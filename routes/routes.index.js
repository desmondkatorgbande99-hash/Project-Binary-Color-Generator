const express = require('express');
const {
  getHomePage,
  getGeneratorPage,
  getAboutPage,
  getSitemapXml,
  getRobotsTxt,
} = require('../controllers/controller');

const router = express.Router();

// PAGE ROUTES
router.get('/', getHomePage);
router.get('/generator', getGeneratorPage);
router.get('/about', getAboutPage);

// SEO ROUTES
router.get('/sitemap.xml', getSitemapXml);
router.get('/robots.txt', getRobotsTxt);

module.exports = router;
