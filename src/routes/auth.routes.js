/**
 * src/routes/auth.routes.js
 * -----------------------------------------------------------------------
 * Handles the "front gate" of the application: account creation, login,
 * and logout. These routes talk directly to Supabase Auth.
 * -----------------------------------------------------------------------
 */

const express = require("express");
const supabase = require("../config/supabaseClient");
const requireAuth = require("../middleware/authMiddleware");

const router = express.Router();

/**
 * POST /auth/signup
 * Creates a new user account via Supabase Auth.
 */
router.post("/signup", async (req, res) => {
  const { email, password } = req.body || {};

  // --- Input validation -------------------------------------------------
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    // --- Delegate account creation to Supabase --------------------------
    const { data, error } = await supabase.auth.signUp({ email, password });

    if (error) {
      // Supabase rejected the signup (e.g., weak password, duplicate email).
      return res.status(400).json({ error: error.message });
    }

    // --- Success: 201 Created with the user object -----------------------
    return res.status(201).json({ user: data.user });
  } catch (err) {
    console.error("Signup error:", err.message);
    return res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * POST /auth/login
 * Authenticates a user and returns an access token (JWT) + refresh token.
 */
router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};

  // --- Input validation -------------------------------------------------
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    // --- Delegate credential verification to Supabase --------------------
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      // Wrong password, unknown email, unverified account, etc.
      return res.status(401).json({ error: "Invalid login credentials" });
    }

    // --- Success: 200 OK with tokens + user info ---------------------------
    return res.status(200).json({
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      expires_in: data.session.expires_in,
      user: data.user,
    });
  } catch (err) {
    console.error("Login error:", err.message);
    return res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * POST /auth/logout
 * Protected route - requires a valid Bearer token.
 * Terminates the user's Supabase session.
 */
router.post("/logout", requireAuth, async (req, res) => {
  try {
    // Supabase's signOut invalidates the refresh token associated with
    // this session. `requireAuth` already confirmed the access token is
    // valid before we got here.
    const { error } = await supabase.auth.signOut(req.token);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    // --- Success: 204 No Content -------------------------------------------
    return res.status(204).send();
  } catch (err) {
    console.error("Logout error:", err.message);
    return res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
