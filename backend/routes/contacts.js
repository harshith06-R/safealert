const express = require("express");
const { pool } = require("../db");
const authMiddleware = require("../middleware/auth");

const router = express.Router();
router.use(authMiddleware);

// GET /api/contacts
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM contacts WHERE user_id = $1 ORDER BY created_at DESC",
      [req.user.id]
    );
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: "Server error." });
  }
});

// POST /api/contacts
router.post("/", async (req, res) => {
  const { name, email, phone } = req.body;
  if (!name || !email) return res.status(400).json({ error: "Name and email required." });

  try {
    const count = await pool.query("SELECT COUNT(*) FROM contacts WHERE user_id = $1", [req.user.id]);
    if (parseInt(count.rows[0].count) >= 5)
      return res.status(400).json({ error: "Maximum 5 contacts allowed." });

    const result = await pool.query(
      "INSERT INTO contacts (user_id, name, email, phone) VALUES ($1, $2, $3, $4) RETURNING *",
      [req.user.id, name, email, phone]
    );
    res.status(201).json(result.rows[0]);
  } catch {
    res.status(500).json({ error: "Server error." });
  }
});

// DELETE /api/contacts/:id
router.delete("/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM contacts WHERE id = $1 AND user_id = $2", [
      req.params.id,
      req.user.id,
    ]);
    res.json({ message: "Contact deleted." });
  } catch {
    res.status(500).json({ error: "Server error." });
  }
});

module.exports = router;
