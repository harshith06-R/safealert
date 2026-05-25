const express = require("express");
const nodemailer = require("nodemailer");
const { pool } = require("../db");
const authMiddleware = require("../middleware/auth");

const router = express.Router();
router.use(authMiddleware);

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // Use Gmail App Password
  },
});

// POST /api/sos/trigger
router.post("/trigger", async (req, res) => {
  const { latitude, longitude, message } = req.body;

  try {
    // Get user info
    const userResult = await pool.query("SELECT name, email FROM users WHERE id = $1", [req.user.id]);
    const user = userResult.rows[0];

    // Get trusted contacts
    const contactsResult = await pool.query(
      "SELECT * FROM contacts WHERE user_id = $1",
      [req.user.id]
    );
    const contacts = contactsResult.rows;

    if (contacts.length === 0)
      return res.status(400).json({ error: "No emergency contacts found. Please add contacts first." });

    // Save alert to DB
    const alertResult = await pool.query(
      "INSERT INTO sos_alerts (user_id, latitude, longitude, message) VALUES ($1, $2, $3, $4) RETURNING *",
      [req.user.id, latitude, longitude, message || "SOS! I need help!"]
    );

    // Build location link
    const mapsLink =
      latitude && longitude
        ? `https://maps.google.com/?q=${latitude},${longitude}`
        : "Location not available";

    // Send emails to all contacts
    const emailPromises = contacts.map((contact) =>
      transporter.sendMail({
        from: `"SafeAlert 🚨" <${process.env.EMAIL_USER}>`,
        to: contact.email,
        subject: `🚨 EMERGENCY ALERT from ${user.name}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 2px solid #e53e3e; border-radius: 8px; overflow: hidden;">
            <div style="background: #e53e3e; padding: 20px; text-align: center;">
              <h1 style="color: white; margin: 0;">🚨 EMERGENCY SOS ALERT</h1>
            </div>
            <div style="padding: 24px;">
              <p style="font-size: 18px;"><strong>${user.name}</strong> needs your help!</p>
              <p style="color: #555;">${message || "SOS! I need help immediately!"}</p>
              <div style="background: #fff5f5; padding: 16px; border-radius: 6px; margin: 16px 0;">
                <p style="margin: 0; font-weight: bold;">📍 Last Known Location:</p>
                <a href="${mapsLink}" style="color: #e53e3e; word-break: break-all;">${mapsLink}</a>
              </div>
              <p style="color: #888; font-size: 13px;">This alert was sent automatically by SafeAlert. Please contact ${user.name} or call emergency services immediately.</p>
            </div>
          </div>
        `,
      })
    );

    await Promise.all(emailPromises);

    res.json({
      message: `SOS alert sent to ${contacts.length} contact(s).`,
      alert: alertResult.rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to send SOS alert." });
  }
});

// GET /api/sos/history
router.get("/history", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM sos_alerts WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20",
      [req.user.id]
    );
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: "Server error." });
  }
});

module.exports = router;
