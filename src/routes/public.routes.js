/**
 * src/routes/public.routes.js
 * -----------------------------------------------------------------------
 * Routes here require NO authentication. Anyone can hit these endpoints.
 * -----------------------------------------------------------------------
 */

const express = require("express");

const router = express.Router();

/**
 * GET /public/info
 * Always accessible, no token needed.
 */
router.get("/info", (req, res) => {
  return res.status(200).json({
    message: "Welcome stranger! This info is public.",
  });
});

module.exports = router;
