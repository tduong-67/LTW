const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");
const router = express.Router();

/**
 * GET /user/list or /api/user/list
 * Returns an array of user objects with only _id, first_name, last_name
 */
router.get("/list", async (request, response) => {
  try {
    const users = await User.find({}, "_id first_name last_name").lean();
    return response.status(200).json(users);
  } catch (error) {
    return response.status(500).json({ error: "Failed to fetch user list" });
  }
});

/**
 * GET /user/counts or /api/user/counts (Helper for Extra Credit)
 * Returns photo count and comment count for all users
 */
router.get("/counts", async (request, response) => {
  try {
    const photoCounts = await Photo.aggregate([
      { $group: { _id: "$user_id", count: { $sum: 1 } } },
    ]);

    const commentCounts = await Photo.aggregate([
      { $unwind: "$comments" },
      { $group: { _id: "$comments.user_id", count: { $sum: 1 } } },
    ]);

    const photoMap = {};
    photoCounts.forEach((item) => {
      if (item._id) photoMap[item._id.toString()] = item.count;
    });

    const commentMap = {};
    commentCounts.forEach((item) => {
      if (item._id) commentMap[item._id.toString()] = item.count;
    });

    const users = await User.find({}, "_id").lean();
    const counts = {};
    users.forEach((u) => {
      const uid = u._id.toString();
      counts[uid] = {
        photoCount: photoMap[uid] || 0,
        commentCount: commentMap[uid] || 0,
      };
    });

    return response.status(200).json(counts);
  } catch (error) {
    return response.status(500).json({ error: "Failed to fetch user counts" });
  }
});

/**
 * GET /user/:id or /api/user/:id
 * Returns detailed information of user with _id of id:
 * _id, first_name, last_name, location, description, occupation
 * Returns 400 if id is invalid or user not found.
 */
router.get("/:id", async (request, response) => {
  const { id } = request.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ error: "Invalid user id" });
  }

  try {
    const user = await User.findById(
      id,
      "_id first_name last_name location description occupation"
    ).lean();

    if (!user) {
      return response
        .status(400)
        .json({ error: `User with id ${id} not found` });
    }

    return response.status(200).json(user);
  } catch (error) {
    return response.status(400).json({ error: "Error fetching user details" });
  }
});

module.exports = router;
