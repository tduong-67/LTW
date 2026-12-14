const express = require("express");
const cors = require("cors");
const path = require("path");
const session = require("express-session");
const dbConnect = require("./db/dbConnect");
const AdminRouter = require("./routes/AdminRouter");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const SchemaInfo = require("./db/schemaInfo");

const app = express();
dbConnect();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || "photo-sharing-secret-key",
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "lax" },
}));
app.use("/images", express.static(path.join(__dirname, "images")));

app.use((req, res, next) => {
  const p = req.path.replace(/\/+$/, "") || "/";
  const open = req.method === "POST" && /^(\/api)?\/(admin\/(login|logout)|user)$/.test(p);
  if (!open && !req.session?.user_id) return res.status(401).send("Unauthorized");
  next();
});

app.use(["/admin", "/api/admin"], AdminRouter);
app.get(["/test/info", "/api/test/info"], async (_, res) => {
  try {
    res.json(await SchemaInfo.findOne({}));
  } catch {
    res.status(500).json({ error: "Failed to fetch schema info" });
  }
});
app.use(["/api/user", "/user"], UserRouter);
app.use("/api/photo", PhotoRouter);
app.use(PhotoRouter);
app.get("/", (_, res) => res.send({ message: "Hello from photo-sharing app API!" }));

const PORT = process.env.PORT || 8081;
if (require.main === module) app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
module.exports = app;
