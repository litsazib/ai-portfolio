const OpenAI = require("openai");

const OPENAI_EMBEDDING_MODEL = process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small";
const OPEN_ROUTER_API_KEY = process.env.OPEN_ROUTER_API_KEY;
const OPEN_ROUTER_API_URL = process.env.OPEN_ROUTER_API_URL || "https://openrouter.ai/api/v1/embeddings";
const OPEN_ROUTER_EMBEDDING_MODEL = process.env.OPEN_ROUTER_EMBEDDING_MODEL || "text-embedding-3-small";

function getOpenAIClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not set");
  }
  return new OpenAI({ apiKey });
}

function formatPayloadError(payload, response) {
  if (!payload) return response.statusText || "Unknown error";
  if (typeof payload === "string") return payload;
  if (payload.error) return payload.error.message || payload.error;
  if (payload.message) return payload.message;
  return JSON.stringify(payload);
}

async function createEmbeddingWithOpenRouter(text) {
  if (!OPEN_ROUTER_API_KEY) {
    throw new Error("OPEN_ROUTER_API_KEY is not set");
  }

  const headers = {
    Authorization: `Bearer ${OPEN_ROUTER_API_KEY}`,
    "Content-Type": "application/json"
  };

  if (process.env.OPEN_ROUTER_SITE_URL) {
    headers["HTTP-Referer"] = process.env.OPEN_ROUTER_SITE_URL;
  }

  if (process.env.OPEN_ROUTER_SITE_NAME) {
    headers["X-Title"] = process.env.OPEN_ROUTER_SITE_NAME;
  }

  const response = await fetch(OPEN_ROUTER_API_URL, {
    method: "POST",
    headers,
    body: JSON.stringify({ model: OPEN_ROUTER_EMBEDDING_MODEL, input: text })
  });

  const payloadText = await response.text();
  let payload;
  try {
    payload = payloadText ? JSON.parse(payloadText) : {};
  } catch (err) {
    if (!response.ok) {
      throw new Error(`OpenRouter embedding error: ${response.status} ${response.statusText} - ${payloadText}`);
    }
    throw new Error("OpenRouter embedding response is not valid JSON");
  }

  if (!response.ok) {
    throw new Error(`OpenRouter embedding error: ${formatPayloadError(payload, response)}`);
  }

  const embedding = payload?.data?.[0]?.embedding;
  if (!Array.isArray(embedding)) {
    throw new Error("OpenRouter embedding response did not contain a valid embedding vector");
  }

  return embedding;
}

async function createEmbedding(text) {
  if (!text || !String(text).trim()) {
    throw new Error("Embedding input text is empty");
  }

  if (OPEN_ROUTER_API_KEY) {
    return createEmbeddingWithOpenRouter(text);
  }

  const openai = getOpenAIClient();

  const response = await openai.embeddings.create({
    model: OPENAI_EMBEDDING_MODEL,
    input: String(text)
  });

  const embedding = response?.data?.[0]?.embedding;
  if (!Array.isArray(embedding)) {
    throw new Error("OpenAI embedding response did not contain a valid embedding vector");
  }

  return embedding;
}

module.exports = {
  createEmbeddingWithOpenRouter,
  createEmbedding
};

// async function createEmbedding(text) {
//   const response = await openai.embeddings.create({
//     model: "text-embedding-3-small",
//     input: text
//   });

//   return response.data[0].embedding;
// }

// module.exports = createEmbedding;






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

