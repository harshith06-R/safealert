require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { initDB } = require("./db");

const authRoutes = require("./routes/auth");
const contactRoutes = require("./routes/contacts");
const sosRoutes = require("./routes/sos");

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/contacts", contactRoutes);
app.use("/api/sos", sosRoutes);

app.get("/", (req, res) => res.json({ message: "SafeAlert API running 🚨" }));

const PORT = process.env.PORT || 5000;

initDB().then(() => {
  app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
});
