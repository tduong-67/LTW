const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const router = express.Router();

/**
 * Helper to fetch photos of user with formatted comments
 */
async function getPhotosOfUser(id, response) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ error: "Invalid user id" });
  }

  try {
    const user = await User.findById(id).lean();
    if (!user) {
      return response.status(400).json({ error: `User with id ${id} not found` });
    }

    const photos = await Photo.find(
      { user_id: id },
      "_id user_id comments file_name date_time"
    ).lean();

    // Collect all commenter IDs
    const commenterIds = new Set();
    photos.forEach((photo) => {
      (photo.comments || []).forEach((c) => {
        if (c.user_id) commenterIds.add(c.user_id.toString());
      });
    });

    const commenters = await User.find(
      { _id: { $in: Array.from(commenterIds) } },
      "_id first_name last_name"
    ).lean();

    const commenterMap = {};
    commenters.forEach((u) => {
      commenterMap[u._id.toString()] = {
        _id: u._id,
        first_name: u.first_name,
        last_name: u.last_name,
      };
    });

    // Assemble response
    const processedPhotos = photos.map((photo) => {
      const processedComments = (photo.comments || []).map((c) => ({
        _id: c._id,
        comment: c.comment,
        date_time: c.date_time,
        user: commenterMap[c.user_id ? c.user_id.toString() : ""] || null,
      }));

      return {
        _id: photo._id,
        user_id: photo.user_id,
        comments: processedComments,
        file_name: photo.file_name,
        date_time: photo.date_time,
      };
    });

    return response.status(200).json(processedPhotos);
  } catch (error) {
    return response.status(400).json({ error: "Error fetching photos of user" });
  }
}

/**
 * GET /photosOfUser/:id or /api/photo/photosOfUser/:id
 */
router.get("/photosOfUser/:id", async (request, response) => {
  return getPhotosOfUser(request.params.id, response);
});

/**
 * Also support /api/photo/:id
 */
router.get("/:id", async (request, response) => {
  return getPhotosOfUser(request.params.id, response);
});

/**
 * GET /commentsOfUser/:id (Extra Credit helper)
 * Returns all comments authored by user with thumbnail photo info
 */
router.get("/commentsOfUser/:id", async (request, response) => {
  const { id } = request.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ error: "Invalid user id" });
  }

  try {
    const user = await User.findById(id).lean();
    if (!user) {
      return response.status(400).json({ error: `User with id ${id} not found` });
    }

    const photos = await Photo.find(
      { "comments.user_id": id },
      "_id file_name comments date_time user_id"
    ).lean();

    const userComments = [];
    photos.forEach((photo) => {
      (photo.comments || []).forEach((c) => {
        if (c.user_id && c.user_id.toString() === id) {
          userComments.push({
            _id: c._id,
            comment: c.comment,
            date_time: c.date_time,
            photo_id: photo._id,
            photo_file_name: photo.file_name,
            photo_owner_id: photo.user_id,
          });
        }
      });
    });

    return response.status(200).json(userComments);
  } catch (error) {
    return response
      .status(400)
      .json({ error: "Error fetching comments of user" });
  }
});

module.exports = router;
