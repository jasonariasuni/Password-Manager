const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const passwordModel = require("../models/passwordModel");
const { encryptPassword, decryptPassword } = require("../utils/encryption");
const { generatePassword } = require("../utils/passwordGenerator");

const router = express.Router();

router.get("/", authMiddleware, async (req, res) => {
  try {
    const rows = await passwordModel.getPasswordsByUser(req.user.id);
    const passwords = rows.map((entry) => ({
      id: entry.id,
      siteName: entry.siteName,
      siteUrl: entry.siteUrl,
      login: entry.login,
      password: decryptPassword(entry.passwordEncrypted),
      notes: entry.notes,
      createdAt: entry.createdAt,
      updatedAt: entry.updatedAt,
    }));
    res.json({ passwords });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to load passwords" });
  }
});

router.post("/", authMiddleware, async (req, res) => {
  const { siteName, siteUrl, login, password, notes } = req.body;

  if (!siteName || !password) {
    return res.status(400).json({ message: "Site name and password are required" });
  }

  try {
    const encryptedPassword = encryptPassword(password);
    const newEntry = await passwordModel.addPassword(
      req.user.id,
      siteName,
      siteUrl || "",
      login || "",
      encryptedPassword,
      notes || ""
    );
    res.status(201).json({ message: "Password saved", entry: { ...newEntry, password } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to save password" });
  }
});

router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const deleted = await passwordModel.deletePassword(req.user.id, req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Password entry not found" });
    }
    res.json({ message: "Password deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to delete password" });
  }
});

router.get("/generate", authMiddleware, (req, res) => {
  const length = parseInt(req.query.length, 10) || 16;
  const password = generatePassword(length);
  res.json({ password });
});

module.exports = router;
