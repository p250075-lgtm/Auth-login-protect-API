/**
 * src/routes/protected.routes.js
 * -----------------------------------------------------------------------
 * Every route in this file is guarded by the `requireAuth` middleware.
 * The middleware runs FIRST; the handler below only executes once a
 * valid Supabase JWT has been confirmed and `req.user` is populated.
 * -----------------------------------------------------------------------
 */

const express = require("express");
const requireAuth = require("../middleware/authMiddleware");

const router = express.Router();

/**
 * GET /protected/profile
 * Returns the authenticated user's own metadata.
 * Middleware guarantees req.user exists and is verified by this point.
 */
router.get("/profile", requireAuth, (req, res) => {
  const { id, email, created_at } = req.user;

  return res.status(200).json({
    id,
    email,
    created_at,
  });
});

/**
 * GET /protected/dashboard
 * A second protected route, added in Stage 4 to prove the middleware
 * is reusable across multiple endpoints without duplicating logic.
 */
router.get("/dashboard", requireAuth, (req, res) => {
  return res.status(200).json({
    message: `Welcome to your dashboard, ${req.user.email}!`,
    userId: req.user.id,
  });
});

module.exports = router;
