const express = require("express");
const cors = require("cors");
const path = require("path");
const HttpError = require("./errors/http-error");

const contactsRoutes = require("./routes/contacts.routes");
const healthRoutes = require("./routes/health.routes");
const errorHandler = require("./middleware/error-handler");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));

app.get("/api", (_req, res) => {
  res.json({ message: "CRM API", endpoints: ["/api/health", "/api/contacts"] });
});

app.use("/api/health", healthRoutes);
app.use("/api/contacts", contactsRoutes);
app.use(/^\/api\/.*/, (_req, _res, next) =>
  next(new HttpError(404, "API route topilmadi"))
);

app.use(errorHandler);

module.exports = app;
