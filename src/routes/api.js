const express = require("express");
const multer = require("multer");
const { chat, testOpenAI, chatWithOpenRouter } = require("../controllers/chatController");
const { upload: uploadController } = require("../controllers/uploadController");
const { health } = require("../controllers/statusController");

const router = express.Router();

// Configure multer for file uploads
const uploadMiddleware = multer({ dest: "uploads/" });

// Logging middleware for routes
router.use((req, res, next) => {
//   console.log(`\n🔗 ROUTE MATCHED: ${req.method} /api/v1${req.path}`);
  next();
});

router.post("/chat", (req, res, next) => {
//   console.log('🎯 Chat endpoint hit');
  chat(req, res, next);
});
router.post("/chat-me", (req, res, next) => {
//   console.log('🎯 Chat me endpoint hit');
  chatWithOpenRouter(req, res, next);
});

router.post("/upload", uploadMiddleware.single("file"), (req, res, next) => {
  uploadController(req, res, next);
});

router.get("/test", (req, res, next) => {
  console.log('🎯 Test endpoint hit');
  health(req, res, next);
});

router.get("/test-openai", (req, res, next) => {
  console.log('🎯 Test OpenAI endpoint hit');
  testOpenAI(req, res, next);
});

console.log('✅ All routes configured');

module.exports = router;