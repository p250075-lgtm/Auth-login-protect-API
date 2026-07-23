/**
 * server.js
 * -----------------------------------------------------------------------
 * Application entry point. Responsible for:
 *   - Loading environment variables
 *   - Creating the Express app
 *   - Wiring up global middleware (JSON parsing, CORS)
 *   - Mounting all route groups (auth, public, protected)
 *   - Serving Swagger UI at /docs
 *   - Starting the HTTP listener
 * -----------------------------------------------------------------------
 */

require("dotenv").config();

const express = require("express");
const cors = require("cors");

const authRoutes = require("./src/routes/auth.routes");
const publicRoutes = require("./src/routes/public.routes");
const protectedRoutes = require("./src/routes/protected.routes");
const setupSwagger = require("./src/swagger/swagger");

// Import supabaseClient here too so that if credentials are missing,
// the app fails fast with a clear error message at startup rather than
// on the first request.
require("./src/config/supabaseClient");

const app = express();
const PORT = process.env.PORT || 3000;

// --- Global middleware ----------------------------------------------------
app.use(cors());
app.use(express.json()); // Parses incoming JSON request bodies into req.body

// --- Route mounting ---------------------------------------------------------
// Each route file owns its own path prefix, keeping server.js thin and
// making it obvious where to add new endpoints.
app.use("/auth", authRoutes);
app.use("/public", publicRoutes);
app.use("/protected", protectedRoutes);

// --- Swagger UI ---------------------------------------------------------------
setupSwagger(app);

// --- Root route (simple sanity check / friendly redirect hint) ------------------
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Auth Login & Protect API is running.",
    docs: "/docs",
  });
});

// --- 404 handler for unknown routes -------------------------------------------
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// --- Centralized error handler (catches anything unexpected) ------------------
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err.stack || err.message);
  res.status(500).json({ error: "Internal server error" });
});

// --- Start server --------------------------------------------------------------
app.listen(PORT, () => {
  console.log("Server running and connected to Supabase");
  console.log(`Listening on http://localhost:${PORT}`);
  console.log(`Swagger docs available at http://localhost:${PORT}/docs`);
});
