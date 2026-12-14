const express = require("express");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");

const router = express.Router();
const uploadPhoto = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } }).any();
const MIME_EXT = { "image/jpeg": ".jpg", "image/jpg": ".jpg", "image/png": ".png", "image/gif": ".gif", "image/webp": ".webp" };

async function getPhotosOfUser(id, res) {
  if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ error: "Invalid user id" });
  try {
    if (!(await User.findById(id).lean())) return res.status(400).json({ error: `User with id ${id} not found` });

    const photos = await Photo.find({ user_id: id }, "_id user_id comments file_name date_time").lean();
    const ids = [...new Set(photos.flatMap((p) => (p.comments || []).map((c) => c.user_id?.toString()).filter(Boolean)))];
    const commenters = await User.find({ _id: { $in: ids } }, "_id first_name last_name").lean();
    const map = Object.fromEntries(commenters.map((u) => [u._id.toString(), { _id: u._id, first_name: u.first_name, last_name: u.last_name }]));

    return res.json(photos.map((p) => ({
      _id: p._id,
      user_id: p.user_id,
      file_name: p.file_name,
      date_time: p.date_time,
      comments: (p.comments || []).map((c) => ({
        _id: c._id,
        comment: c.comment,
        date_time: c.date_time,
        user: map[c.user_id?.toString()] || null,
      })),
    })));
  } catch {
    return res.status(400).json({ error: "Error fetching photos of user" });
  }
}

router.get(["/photosOfUser/:id", "/:id"], (req, res) => getPhotosOfUser(req.params.id, res));

router.get("/commentsOfUser/:id", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ error: "Invalid user id" });
  try {
    if (!(await User.findById(id).lean())) return res.status(400).json({ error: `User with id ${id} not found` });
    const photos = await Photo.find({ "comments.user_id": id }, "_id file_name comments date_time user_id").lean();
    const comments = photos.flatMap((p) =>
      (p.comments || [])
        .filter((c) => c.user_id?.toString() === id)
        .map((c) => ({
          _id: c._id,
          comment: c.comment,
          date_time: c.date_time,
          photo_id: p._id,
          photo_file_name: p.file_name,
          photo_owner_id: p.user_id,
        }))
    );
    return res.json(comments);
  } catch {
    return res.status(400).json({ error: "Error fetching comments of user" });
  }
});

router.post("/commentsOfPhoto/:photo_id", async (req, res) => {
  const { photo_id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(photo_id)) return res.status(400).send("Invalid photo id.");
  const { comment } = req.body || {};
  if (typeof comment !== "string" || !comment.trim()) return res.status(400).send("Comment text cannot be empty.");

  try {
    const photo = await Photo.findById(photo_id);
    if (!photo) return res.status(400).send(`Photo with id ${photo_id} not found.`);

    photo.comments.push({ comment: comment.trim(), date_time: new Date(), user_id: req.session.user_id });
    await photo.save();

    const saved = photo.comments[photo.comments.length - 1];
    const user = await User.findById(req.session.user_id, "_id first_name last_name").lean();
    return res.json({ _id: saved._id, comment: saved.comment, date_time: saved.date_time, user_id: saved.user_id, user: user || null });
  } catch {
    return res.status(400).send("Failed to add comment.");
  }
});

router.post("/photos/new", (req, res) => {
  uploadPhoto(req, res, async (err) => {
    if (err) return res.status(400).send(err.message || "Error uploading file.");
    const file = req.file || req.files?.[0];
    if (!file?.buffer?.length) return res.status(400).send("No photo file provided.");

    try {
      const imagesDir = path.join(__dirname, "..", "images");
      await fs.promises.mkdir(imagesDir, { recursive: true });

      const rawExt = path.extname(file.originalname || "").toLowerCase();
      const ext = rawExt || MIME_EXT[file.mimetype] || ".jpg";
      const safeBase = path.basename(file.originalname || "photo", rawExt).replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 40) || "photo";
      const file_name = `U${Date.now()}_${Math.random().toString(36).slice(2, 8)}_${safeBase}${ext}`;

      await fs.promises.writeFile(path.join(imagesDir, file_name), file.buffer);
      const p = await Photo.create({ file_name, date_time: new Date(), user_id: req.session.user_id, comments: [] });
      return res.json({ _id: p._id, file_name: p.file_name, date_time: p.date_time, user_id: p.user_id, comments: p.comments });
    } catch {
      return res.status(500).send("Failed to save uploaded photo.");
    }
  });
});

module.exports = router;
