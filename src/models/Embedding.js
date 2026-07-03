const mongoose = require("mongoose");

const embeddingSchema = new mongoose.Schema(
  {
    content: String,
    embedding: [Number],
    fileName: String,
    category: String
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "Embedding",
  embeddingSchema
);