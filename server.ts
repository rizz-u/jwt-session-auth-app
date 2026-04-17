import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import jwt from "jsonwebtoken";
import cors from "cors";

// Mock user for demo - In a real app, this would be in a database
const MOCK_USER = {
  username: "admin",
  password: "password123"
};

const JWT_SECRET = process.env.JWT_SECRET || "default_secret_key_for_dev";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API Routes
  app.post("/api/login", (req, res) => {
    const { username, password } = req.body;

    if (username === MOCK_USER.username && password === MOCK_USER.password) {
      const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: "1h" });
      return res.json({ token, message: "Login successful" });
    }

    return res.status(401).json({ message: "Invalid username or password" });
  });

  app.get("/api/protected", (req, res) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({ message: "Access denied. No token provided." });
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      res.json({ 
        message: "Protected data retrieved successfully!", 
        user: decoded,
        timestamp: new Date().toISOString(),
        secretInfo: "This message is only visible to authenticated users."
      });
    } catch (error) {
      res.status(403).json({ message: "Invalid or expired token" });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
