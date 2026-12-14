const mongoose = require("mongoose");
require("dotenv").config();

module.exports = async function dbConnect() {
  if (mongoose.connection.readyState !== 0) return;
  try {
    await mongoose.connect(process.env.DB_URL);
    console.log("Successfully connected to MongoDB Atlas!");
  } catch (err) {
    console.error("Unable to connect to MongoDB Atlas!", err);
  }
};
