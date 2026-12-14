const mongoose = require("mongoose");
require("dotenv").config();
const models = require("../modelData/models.js");
const User = require("./userModel.js");
const Photo = require("./photoModel.js");
const SchemaInfo = require("./schemaInfo.js");

async function dbLoad() {
  try {
    await mongoose.connect(process.env.DB_URL);
    await Promise.all([User.deleteMany({}), Photo.deleteMany({}), SchemaInfo.deleteMany({})]);

    const idMap = {};
    for (const u of models.userListModel()) {
      const saved = await User.create({
        first_name: u.first_name,
        last_name: u.last_name,
        location: u.location,
        description: u.description,
        occupation: u.occupation,
        login_name: u.last_name.toLowerCase(),
        password: "weak",
      });
      idMap[u._id] = saved._id;
      u.objectID = saved._id;
    }

    const photos = Object.keys(idMap).flatMap((id) => models.photoOfUserModel(id));
    for (const p of photos) {
      await Photo.create({
        file_name: p.file_name,
        date_time: p.date_time,
        user_id: idMap[p.user_id],
        comments: (p.comments || []).map((c) => ({
          comment: c.comment,
          date_time: c.date_time,
          user_id: c.user.objectID,
        })),
      });
    }

    await SchemaInfo.create({ version: "1.0" });
    console.log("Database loaded successfully.");
  } catch (err) {
    console.error("Error loading database:", err);
  } finally {
    await mongoose.disconnect();
  }
}

dbLoad();
