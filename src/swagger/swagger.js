/**
 * src/swagger/swagger.js
 * -----------------------------------------------------------------------
 * Wires up swagger-ui-express to serve our OpenAPI 3.0 spec at /docs.
 * Because the spec defines a "bearerAuth" security scheme, Swagger UI
 * automatically renders an "Authorize" padlock button and lock icons
 * next to every route that references it.
 * -----------------------------------------------------------------------
 */

const swaggerUi = require("swagger-ui-express");
const openapiSpec = require("./openapi.json");

function setupSwagger(app) {
  app.use(
    "/docs",
    swaggerUi.serve,
    swaggerUi.setup(openapiSpec, {
      customSiteTitle: "Auth Login & Protect API Docs",
    })
  );
}

module.exports = setupSwagger;
