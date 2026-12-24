// load .env before anything else, because the files below read the secrets as they load
require("dotenv").config();

const path = require("path");
const express = require("express");

// stop early with a clear message instead of running with weak or missing secrets
for (const name of ["JWT_SECRET", "ENCRYPTION_KEY"]) {
  if (!process.env[name]) {
    console.error(`${name} is missing. Copy .env.example to .env and fill it in.`);
    process.exit(1);
  }
}

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/passwords", require("./routes/passwordRoutes"));

// express 5 sends any error thrown in a route here, so the routes don't need try/catch.
// client mistakes (like broken json) keep their 4xx code, everything else is a 500
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ message: status < 500 ? "Invalid request" : "Something went wrong" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
