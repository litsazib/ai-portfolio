const createEmbedding = require("../utils/embeddingService");
const  createEmbeddingWithOpenRouter  = require("../utils/embeddingService");
const searchVector = require("../utils/vectorSearch");

const openRouterBaseUrl = process.env.OPEN_ROUTER_API_URL || "https://openrouter.ai/api/v1";
const openRouterEmbeddingModel = process.env.OPEN_ROUTER_EMBEDDING_MODEL || "text-embedding-3-small";
const openRouterChatModel = process.env.OPEN_ROUTER_CHAT_MODEL || "openai/gpt-4o";

async function openRouterChatCompletion(messages) {
  if (!process.env.OPEN_ROUTER_API_KEY) {
    throw new Error("OPEN_ROUTER_API_KEY is not set");
  }

  const headers = {
    Authorization: `Bearer ${process.env.OPEN_ROUTER_API_KEY}`,
    "Content-Type": "application/json"
  };

  if (process.env.OPEN_ROUTER_SITE_URL) {
    headers["HTTP-Referer"] = process.env.OPEN_ROUTER_SITE_URL;
  }

  if (process.env.OPEN_ROUTER_SITE_NAME) {
    headers["X-Title"] = process.env.OPEN_ROUTER_SITE_NAME;
  }

  const response = await fetch(`${openRouterBaseUrl}/chat/completions`, {
    method: "POST",
    headers,
    body: JSON.stringify({ model: openRouterChatModel, messages })
  });

  const respText = await response.text();
  let payload;
  try {
    payload = respText ? JSON.parse(respText) : {};
  } catch (err) {
    if (!response.ok) {
      throw new Error(`OpenRouter error: ${response.status} ${response.statusText} - ${respText.slice(0,1000)}`);
    }
    return respText;
  }

  if (!response.ok) {
    let openRouterError = payload?.error ?? payload?.message ?? payload;
    if (typeof openRouterError === "object") {
      try {
        openRouterError = JSON.stringify(openRouterError, null, 2);
      } catch (e) {
        openRouterError = String(openRouterError);
      }
    }
    throw new Error(`OpenRouter error: ${openRouterError}`);
  }

  const content = payload?.choices?.[0]?.message?.content ?? payload?.choices?.[0]?.message ?? payload?.result ?? null;
  if (typeof content === 'string') return content;
  return content ? JSON.stringify(content) : "";
}

exports.chatWithOpenRouter = async (req, res) => {
  try {
    const { question } = req.body;
    console.log('📝 Question received:', question);
    
    if (!question || typeof question !== "string") {
      return res.status(400).json({
        status: "fail",
        message: "Question is required"
      });
    }

    const vector = await createEmbeddingWithOpenRouter(question);
    // console.log('✅ Embedding created, vector length:', vector?.length);
    console.log('✅ Chat Embedding created, vector:', vector);
    
    console.log('✅ Searching vectors...');
    const results = await searchVector(vector);
    console.log('✅ Search results found:', results?.length);
    // console.log('✅ Search results found:', results);

    // Build a source-aware context: include filename and truncated content for each result
    const maxSources = 5;
    const maxCharsPerSource = 1200;
    const contextPieces = results
      .slice(0, maxSources)
      .map((item, idx) => {
        const text = String(item.content || "");
        const snippet = text.length > maxCharsPerSource ? text.slice(0, maxCharsPerSource) + "\n..." : text;
        return `Source ${idx + 1} (${item.fileName || 'unknown'}):\n${snippet}`;
      });
    const context = contextPieces.join("\n\n");
    console.log('📄 Context built, pieces:', contextPieces.length);

    if (!context || context.trim().length === 0) {
      console.log('⚠️ No relevant context was found for this question');
      return res.json({
        status: "success",
        answer: "No relevant information was found in the uploaded documents for that question."
      });
    }

    console.log('🤖 Calling OpenRouter API...');

    const sources = results.slice(0, maxSources).map(r => r.fileName).filter(Boolean);

    const messages = [
      {
        role: "system",
        content: `You are a helpful assistant. Answer the user's question using ONLY the provided document context below. Cite sources inline using the format (Source 1), (Source 2), etc. If the answer cannot be found in the context, say "I don't know". Keep the answer concise and factual.`
      },
      {
        role: "user",
        content: `Document context:\n\n${context}\n\nQuestion:\n${question}\n\nInstructions: Answer based only on the above document content. After your answer, include a short "Sources:" list referencing the source numbers and file names you used.`
      }
    ];

    const rawAnswer = await openRouterChatCompletion(messages);
    const answer = rawAnswer || "I could not generate an answer from the provided context.";

    

    res.json({
      status: "success",
      answer,
      sources: [...new Set(sources)]
    });
  } catch (err) {
    console.log('❌ ERROR in chat controller:', err.message);
    res.status(500).json({
      status: "error",
      error: err.message
    });
  }
};
