/**
 * src/config/supabaseClient.js
 * -----------------------------------------------------------------------
 * This module is responsible for a SINGLE thing: creating and exporting
 * one shared Supabase client instance for the entire application.
 *
 * Why centralize this?
 *  - We never want to re-read env vars or re-create clients in every route.
 *  - It gives us one place to fail fast if credentials are missing.
 * -----------------------------------------------------------------------
 */

const { createClient } = require("@supabase/supabase-js");

const { SUPABASE_URL, SUPABASE_KEY } = process.env;

// Fail fast: if the server is missing critical config, don't let it silently
// start in a broken state. Crash immediately with a clear error message.
if (!SUPABASE_URL || !SUPABASE_KEY) {
  throw new Error(
    "Missing SUPABASE_URL or SUPABASE_KEY environment variables. " +
      "Copy .env.example to .env and fill in your Supabase project credentials."
  );
}

// Create the shared Supabase client using the anon/public key.
// This client is safe to use for auth flows (signUp, signIn, getUser, signOut)
// because Supabase enforces its own security rules server-side.
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    // We are managing tokens ourselves (stateless API), so we don't want
    // the SDK trying to persist sessions to disk/localStorage on the server.
    persistSession: false,
    autoRefreshToken: false,
  },
});

module.exports = supabase;
