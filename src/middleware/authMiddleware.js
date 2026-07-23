/**
 * src/middleware/authMiddleware.js
 * -----------------------------------------------------------------------
 * This is the "guard at the door". Any route that uses this middleware
 * will only execute its own logic AFTER this function confirms the
 * request carries a valid, unexpired Supabase JWT.
 *
 * Responsibilities:
 *   1. Read the Authorization header.
 *   2. Confirm it is formatted as: "Bearer <token>"
 *   3. Extract the raw JWT string.
 *   4. Ask Supabase to verify the token (supabase.auth.getUser(token)).
 *   5. On success: attach the authenticated user + token to `req` and
 *      call next() so the real route handler can run.
 *   6. On failure: short-circuit with a 401 response - the route handler
 *      never runs.
 * -----------------------------------------------------------------------
 */

const supabase = require("../config/supabaseClient");

async function requireAuth(req, res, next) {
  const authHeader = req.headers["authorization"];

  // Case 1: No header at all, or header doesn't start with "Bearer ".
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Access token required" });
  }

  // Extract the token portion after "Bearer ".
  const token = authHeader.split(" ")[1];

  // Case 2: Header said "Bearer " but nothing came after it.
  if (!token) {
    return res.status(401).json({ error: "Access token required" });
  }

  try {
    // Ask Supabase to validate this token and return the associated user.
    // This call verifies the JWT signature + expiry against Supabase itself,
    // so we never have to manually decode/verify JWTs ourselves.
    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data?.user) {
      // Token is invalid, tampered with, or expired.
      return res.status(401).json({ error: "Invalid or expired token" });
    }

    // Attach the verified user (and raw token, useful for logout) to the
    // request object so downstream route handlers can use it.
    req.user = data.user;
    req.token = token;

    // Verification succeeded — let the real route handler run.
    return next();
  } catch (err) {
    // Network/unexpected errors talking to Supabase also result in a 401
    // here since we cannot confirm the user's identity.
    console.error("Auth middleware error:", err.message);
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

module.exports = requireAuth;
