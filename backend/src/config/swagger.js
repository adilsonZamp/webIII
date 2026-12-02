const swaggerJsdoc = require("swagger-jsdoc");

module.exports = swaggerJsdoc({
    definition: {
        openapi: "3.0.0",
        info: { title: "API EcoTrack", version: "1.0.0" },
        servers: [{ url: `http://localhost:${process.env.PORT || 3000}/api` }],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                },
            },
        },
    },
    apis: ["./src/routes/*.js"],
});
