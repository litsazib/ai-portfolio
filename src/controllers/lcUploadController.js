const path = require('path');
const { PDFLoader } = require('langchain/document_loaders/fs/pdf');
const { TextLoader } = require('langchain/document_loaders/fs/text');
const { DocxLoader } = require('langchain/document_loaders/fs/docx');
const { RecursiveCharacterTextSplitter } = require('langchain/text_splitter');
const createEmbedding = require('../utils/embeddingService');
const EmbeddingModel = require('../models/Embedding');

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 1000,
  chunkOverlap: 200
});

async function loadWithLangChain(filePath, originalName) {
  const ext = path.extname(originalName || filePath).toLowerCase();

  if (ext === '.pdf') {
    const loader = new PDFLoader(filePath);
    return loader.load();
  }

  if (ext === '.txt' || ext === '.md' || ext === '.text') {
    const loader = new TextLoader(filePath, 'utf8');
    return loader.load();
  }

  if (ext === '.docx' || ext === '.doc') {
    const loader = new DocxLoader(filePath);
    return loader.load();
  }

  throw new Error(`Unsupported file type: ${ext}. LangChain upload supports .pdf, .txt, .md, .docx`);
}

exports.lcUpload = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ status: 'fail', message: 'No file uploaded' });
    }

    const uploadPath = req.file.path;
    const originalName = req.file.originalname;

    const docs = await loadWithLangChain(uploadPath, originalName);
    if (!docs || docs.length === 0) {
      return res.status(400).json({ status: 'fail', message: 'No document content could be loaded with LangChain' });
    }

    const chunks = await splitter.splitDocuments(docs);
    if (!chunks || chunks.length === 0) {
      return res.status(400).json({ status: 'fail', message: 'No document chunks were created' });
    }

    await EmbeddingModel.deleteMany({ fileName: originalName });

    const created = [];
    for (const chunk of chunks) {
      const vector = await createEmbedding(chunk.pageContent || chunk.content || chunk);
      const record = await EmbeddingModel.create({
        content: chunk.pageContent || chunk.content || String(chunk),
        embedding: vector,
        fileName: originalName,
        category: 'langchain-upload'
      });
      created.push(record);
    }

    return res.json({
      status: 'success',
      message: 'File uploaded and embedded using LangChain',
      fileName: originalName,
      chunksCreated: created.length
    });
  } catch (error) {
    console.error('❌ ERROR in lcUploadController:', error?.message || error);
    return res.status(500).json({ status: 'error', message: error?.message || String(error) });
  }
};
