const express = require("express");
const User = require("../db/userModel");

const router = express.Router();

router.post("/login", async (req, res) => {
  const { login_name, password } = req.body || {};
  if (typeof login_name !== "string" || !login_name.trim()) return res.status(400).send("Login name is required.");
  if (typeof password !== "string" || !password) return res.status(400).send("Password is required.");

  try {
    const name = login_name.trim();
    const user = await User.findOne({ login_name: name }).lean();
    if (!user) return res.status(400).send(`No account found with login name "${name}".`);
    if (user.password !== password) return res.status(400).send("Incorrect password.");

    Object.assign(req.session, {
      user_id: user._id.toString(),
      login_name: user.login_name,
      first_name: user.first_name,
      last_name: user.last_name,
    });
    return res.json({ _id: user._id, first_name: user.first_name, last_name: user.last_name, login_name: user.login_name });
  } catch {
    return res.status(500).send("Failed to process login.");
  }
});

router.post("/logout", (req, res) => {
  if (!req.session?.user_id) return res.status(400).send("No user is currently logged in.");
  req.session.destroy((err) => {
    if (err) return res.status(500).send("Failed to log out.");
    res.clearCookie("connect.sid");
    return res.json({ message: "Logged out successfully." });
  });
});

router.get("/session", async (req, res) => {
  try {
    const user = await User.findById(req.session.user_id, "_id first_name last_name login_name").lean();
    if (!user) {
      req.session.destroy(() => {});
      return res.status(401).send("Unauthorized");
    }
    return res.json(user);
  } catch {
    return res.status(500).send("Failed to verify session.");
  }
});

module.exports = router;
