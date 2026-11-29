const express = require("express");
const app = express();
const cors = require("cors");
const path = require("path");
const dbConnect = require("./db/dbConnect");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const SchemaInfo = require("./db/schemaInfo");

dbConnect();

app.use(cors());
app.use(express.json());

// Serve static images
app.use("/images", express.static(path.join(__dirname, "images")));

// Schema info for testing
app.get(["/test/info", "/api/test/info"], async (request, response) => {
  try {
    const info = await SchemaInfo.findOne({});
    return response.status(200).json(info);
  } catch (error) {
    return response.status(500).json({ error: "Failed to fetch schema info" });
  }
});

// User routes - support both /user and /api/user
app.use("/api/user", UserRouter);
app.use("/user", UserRouter);

// Photo routes - support both /api/photo and direct paths /photosOfUser/:id
app.use("/api/photo", PhotoRouter);
app.use(PhotoRouter);

app.get("/", (request, response) => {
  response.send({ message: "Hello from photo-sharing app API!" });
});

const PORT = process.env.PORT || 8081;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
