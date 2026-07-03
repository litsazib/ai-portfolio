const extractText = require("../utils/extractText");
const chunkText = require("../utils/chunkText");
const { createEmbedding, createEmbeddingWithOpenRouter } = require("../utils/embeddingService");
const EmbeddingModel = require("../models/Embedding");

exports.upload = async (req, res) => {
  console.log('Received file:', req.file);
  try {
    if (!req.file) {
      console.log('❌ No file uploaded', req.file);
      return res.status(400).json({
        status: "fail",
        message: "No file uploaded"
      });
    }

    const text = await extractText(req.file);
    console.log('✅ Text extracted from file,:', text);

    if (!text || !text.trim()) {
      return res.status(400).json({
        status: "fail",
        message: "No text extracted from file"
      });
    }

    const chunks = chunkText(text);
    console.log('✅ Text chunked into:', chunks);
    const createdChunks = [];

    await EmbeddingModel.deleteMany({ fileName: req.file.originalname });
    console.log('✅ Deleted old embeddings for file:', req.file.originalname);

    console.log('✅ Starting embedding process...');
    for (const chunk of chunks) {
      const vector = await createEmbeddingWithOpenRouter(chunk);
      console.log('Vector####:', vector);

      const record = await EmbeddingModel.create({
        content: chunk,
        embedding: vector,
        fileName: req.file.originalname
      });
      console.log('Record saved to DB:', record._id);
      createdChunks.push(record);
    }

    console.log('✅ All chunks created:', createdChunks.length);

    res.json({
      status: "success",
      message: `File "${req.file.originalname}" uploaded and embedded successfully`,
      fileName: req.file.originalname,
      chunksCreated: createdChunks.length
    });
  } catch (error) {
    console.log('❌ ERROR in upload controller[catch block]:', error.message);
    res.status(500).json({
      status: "error",
      message: error.message
    });
  }
};