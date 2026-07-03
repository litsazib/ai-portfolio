const OpenAI = require("openai");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

async function createEmbedding(text) {
  const response =
    await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: text
    });

  return response.data[0].embedding;
}

module.exports = createEmbedding;


/*====== To Generate Embeddings with Ollama ======*/ 
// const OpenAI = require("openai");
// const openai = new OpenAI({
//   baseURL: "http://localhost:11434/v1",
//   apiKey: "ollama" 
// });

// async function createEmbedding(text) {
//   const response = await openai.embeddings.create({
//     // Make sure you ran 'ollama pull nomic-embed-text' in your terminal first!
//     model: "nomic-embed-text", 
//     input: text
//   });

//   return response.data[0].embedding;
// }

// module.exports = createEmbedding;


/*====== To Generate Embeddings with GROQ API ======*/

// const { Groq } = require("groq-sdk");

// function getGroqClient() {
//   const apiKey = process.env.GROQ_API_KEY;

//   if (!apiKey) {
//     throw new Error("GROQ_API_KEY is not set. Add it to your environment variables before uploading files.");
//   }

//   return new Groq({ apiKey });
// }

// async function createEmbedding(text) {
//   if (!text || !String(text).trim()) {
//     throw new Error("Embedding input text is empty");
//   }

//   const groq = getGroqClient();

//   try {
//     const response = await groq.embeddings.create({
//       model: "openai/gpt-oss-120b",
//       input: String(text),
//       encoding_format: "float"
//     });

//     const embedding = response?.data?.[0]?.embedding;

//     if (Array.isArray(embedding) && embedding.length > 0) {
//       return embedding;
//     }

//     throw new Error("Groq embedding response did not contain a valid vector");
//   } catch (error) {
//     console.error("⚠️ Groq embedding request failed:", error.message || error);
//     throw new Error(`Failed to create embedding: ${error.message || "Unknown error"}`);
//   }
// }

// module.exports = createEmbedding;

