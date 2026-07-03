require("dotenv").config();

const express = require("express");
const cors = require("cors");
const apiRouter = require("./src/routes/api");
require("./src/config/db");

console.log('🚀 Initializing server...');

const app = express();

app.use(cors());
app.use(express.json());

// Global request logging middleware
app.use((req, res, next) => {
  // console.log(`\n📨 INCOMING REQUEST:`);
  // console.log(`   Method: ${req.method}`);
  // console.log(`   URL: ${req.originalUrl}`);
  // console.log(`   Path: ${req.path}`);
  // console.log(`   Body:`, req.body);
  next();
});

console.log('✅ Middleware configured');

// API routes
app.use("/api/v1", apiRouter);

// 404 handler for undefined routes
app.use((req, res) => {
  console.log(`⚠️  404 - ${req.method} ${req.originalUrl}`);
  res.status(404).json({ status: "fail", data: "Url Not Found" });
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`🎉 Server running on http://localhost:${port}`);
});