const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");

const router = express.Router();
const REQUIRED = [["login_name", "Login name"], ["password", "Password"], ["first_name", "First name"], ["last_name", "Last name"]];
const trimStr = (v) => (typeof v === "string" ? v.trim() : "");

router.post("/", async (req, res) => {
  const body = req.body || {};
  for (const [k, label] of REQUIRED) {
    if (typeof body[k] !== "string" || !body[k].trim()) {
      return res.status(400).send(`${label} is required and must be a non-empty string.`);
    }
  }

  const login_name = body.login_name.trim();
  try {
    if (await User.findOne({ login_name }).lean()) {
      return res.status(400).send(`Login name "${login_name}" already exists.`);
    }
    const u = await User.create({
      login_name,
      password: body.password,
      first_name: body.first_name.trim(),
      last_name: body.last_name.trim(),
      location: trimStr(body.location),
      description: trimStr(body.description),
      occupation: trimStr(body.occupation),
    });
    return res.json({
      _id: u._id, login_name: u.login_name, first_name: u.first_name, last_name: u.last_name,
      location: u.location, description: u.description, occupation: u.occupation,
    });
  } catch {
    return res.status(400).send("Failed to register user.");
  }
});

router.get("/list", async (_, res) => {
  try {
    return res.json(await User.find({}, "_id first_name last_name").lean());
  } catch {
    return res.status(500).json({ error: "Failed to fetch user list" });
  }
});

router.get("/counts", async (_, res) => {
  try {
    const [photoCounts, commentCounts, users] = await Promise.all([
      Photo.aggregate([{ $group: { _id: "$user_id", count: { $sum: 1 } } }]),
      Photo.aggregate([{ $unwind: "$comments" }, { $group: { _id: "$comments.user_id", count: { $sum: 1 } } }]),
      User.find({}, "_id").lean(),
    ]);
    const toMap = (arr) => Object.fromEntries(arr.filter((x) => x._id).map((x) => [x._id.toString(), x.count]));
    const pMap = toMap(photoCounts);
    const cMap = toMap(commentCounts);
    return res.json(Object.fromEntries(users.map((u) => {
      const id = u._id.toString();
      return [id, { photoCount: pMap[id] || 0, commentCount: cMap[id] || 0 }];
    })));
  } catch {
    return res.status(500).json({ error: "Failed to fetch user counts" });
  }
});

router.get("/:id", async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ error: "Invalid user id" });
  try {
    const user = await User.findById(id, "_id first_name last_name location description occupation").lean();
    if (!user) return res.status(400).json({ error: `User with id ${id} not found` });
    return res.json(user);
  } catch {
    return res.status(400).json({ error: "Error fetching user details" });
  }
});

module.exports = router;
